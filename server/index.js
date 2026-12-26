import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { createDemoStore } from "./demoStore.js";
import { createSupabaseStore } from "./supabaseStore.js";
import { HttpError } from "./http.js";

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const CLIENT_URL = (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, "");

const SUPABASE_URL = process.env.SUPABASE_URL?.trim();
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY?.trim();
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const useSupabase = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_SERVICE_ROLE_KEY);

if (!useSupabase && SUPABASE_URL) {
  console.warn("Supabase is missing one or more keys. Running with the built-in demo database.");
}

const store = useSupabase
  ? createSupabaseStore({
      url: SUPABASE_URL,
      anonKey: SUPABASE_ANON_KEY,
      serviceKey: SUPABASE_SERVICE_ROLE_KEY,
      clientUrl: CLIENT_URL,
    })
  : createDemoStore(CLIENT_URL);

app.use(express.json({ limit: "1mb" }));

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value, field, { required = true, max = 2000 } = {}) {
  const result = typeof value === "string" ? value.trim() : "";
  if (required && !result) throw new HttpError(400, `Полето „${field}“ е задължително.`);
  if (result.length > max) throw new HttpError(400, `Полето „${field}“ е твърде дълго.`);
  return result;
}

function emailValue(value) {
  const email = text(value, "Имейл", { max: 254 }).toLowerCase();
  if (!EMAIL_PATTERN.test(email)) throw new HttpError(400, "Моля, въведете валиден имейл адрес.");
  return email;
}

function passwordValue(value) {
  if (typeof value !== "string" || value.length < 6) {
    throw new HttpError(400, "Паролата трябва да е поне 6 знака.");
  }
  if (value.length > 72) throw new HttpError(400, "Паролата трябва да е до 72 знака.");
  return value;
}

function idValue(value, label = "обект") {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, `Невалиден идентификатор на ${label}.`);
  return id;
}

function oneOf(value, allowed, field) {
  if (!allowed.includes(value)) throw new HttpError(400, `Невалидна стойност за поле „${field}“.`);
  return value;
}

function animalData(body) {
  const age = Number(body.age);
  if (!Number.isInteger(age) || age < 0 || age > 40) {
    throw new HttpError(400, "Възрастта трябва да е цяло число между 0 и 40.");
  }

  const imageUrl = text(body.imageUrl, "URL на основната снимка", { required: false, max: 1000 });
  const gallery = Array.isArray(body.gallery)
    ? body.gallery
        .map((url) => text(url, "URL на снимка от галерията", { required: false, max: 1000 }))
        .filter(Boolean)
        .slice(0, 10)
    : [];

  const allImages = [...new Set([imageUrl, ...gallery].filter(Boolean))];

  return {
    name: text(body.name, "Име", { max: 80 }),
    species: text(body.species, "Вид", { max: 50 }),
    breed: text(body.breed, "Порода", { max: 80 }),
    gender: oneOf(text(body.gender, "Пол", { max: 20 }), ["Male", "Female"], "Пол"),
    age,
    size: oneOf(text(body.size, "Размер", { max: 20 }), ["Small", "Medium", "Large"], "Размер"),
    colors: text(body.colors, "Цветове", { max: 80 }),
    description: text(body.description, "Описание", { max: 2000 }),
    status: oneOf(body.status || "Available", ["Available", "Adopted"], "Статус"),
    imageUrl: allImages[0] || "",
    gallery: allImages,
  };
}

function requestData(body) {
  return {
    animalId: idValue(body.animalId, "животно"),
    housing: text(body.housing, "Информация за жилището", { max: 1000 }),
    experience: text(body.experience, "Опит с животните", { max: 1000 }),
    comment: text(body.comment, "Коментар", { required: false, max: 1000 }),
  };
}

function profileData(body) {
  return {
    firstName: text(body.firstName, "Име", { max: 60 }),
    lastName: text(body.lastName, "Фамилия", { max: 60 }),
    phone: text(body.phone, "Телефон", { required: false, max: 40 }),
    city: text(body.city, "Град", { required: false, max: 80 }),
    bio: text(body.bio, "За вас", { required: false, max: 500 }),
  };
}

function getToken(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7).trim() : null;
}

async function requireAuth(req, _res, next) {
  const token = getToken(req);
  if (!token) throw new HttpError(401, "Моля, влезте в профила си, за да продължите.");

  const user = await store.getUser(token);
  if (!user) throw new HttpError(401, "Сесията ви изтече. Моля, влезте отново.");

  req.user = user;
  req.token = token;
  next();
}

function requireRole(role) {
  return (req, _res, next) => {
    if (req.user.role !== role) {
      const message =
        role === "admin" ? "Изисква се администраторски достъп." : "Само осиновители могат да подават заявления за осиновяване.";
      return next(new HttpError(403, message));
    }
    next();
  };
}

const adminOnly = [requireAuth, requireRole("admin")];
const adopterOnly = [requireAuth, requireRole("user")];

app.get("/api/config", (_req, res) => {
  res.json({
    demoMode: store.isDemo,
    demoAccounts: store.isDemo
      ? [
          {
            role: "Администратор",
            name: "Мая Томпсън",
            email: "admin@pawhaven.local",
            password: "admin123",
          },
          {
            role: "Осиновител",
            name: "Моргет Абрахамов",
            email: "adopter@example.com",
            password: "adopter123",
          },
        ]
      : [],
  });
});

// Auth
app.post("/api/auth/login", async (req, res) => {
  const email = emailValue(req.body.email);
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (!password) throw new HttpError(400, "Паролата е задължителна.");
  res.json(await store.login(email, password));
});

app.post("/api/auth/register", async (req, res) => {
  const result = await store.register({
    firstName: text(req.body.firstName, "Име", { max: 60 }),
    lastName: text(req.body.lastName, "Фамилия", { max: 60 }),
    email: emailValue(req.body.email),
    password: passwordValue(req.body.password),
  });
  res.status(201).json(result);
});

app.post("/api/auth/logout", async (req, res) => {
  const token = getToken(req);
  if (token) await store.logout(token);
  res.json({ message: "Излязохте от профила си." });
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.post("/api/auth/forgot-password", async (req, res) => {
  const email = emailValue(req.body.email);
  const resetUrl = await store.forgotPassword(email);
  res.json({
    message: "Ако съществува профил с този имейл, е създадена връзка за възстановяване на паролата.",
    resetUrl: resetUrl || undefined,
  });
});

app.post("/api/auth/reset-password", async (req, res) => {
  const result = await store.resetPassword({
    token: typeof req.body.token === "string" ? req.body.token : "",
    accessToken: typeof req.body.accessToken === "string" ? req.body.accessToken : "",
    password: passwordValue(req.body.password),
  });
  res.json(result);
});

// Profile
app.put("/api/profile", requireAuth, async (req, res) => {
  const user = await store.updateProfile(req.user.id, profileData(req.body));
  res.json({ user });
});

// Users (admin)
app.get("/api/users", adminOnly, async (_req, res) => {
  res.json(await store.listUsers());
});

app.patch("/api/users/:id/status", adminOnly, async (req, res) => {
  if (req.params.id === req.user.id) {
    throw new HttpError(400, "Не можете да промените статуса на собствения си профил.");
  }
  const status = oneOf(req.body.status, ["active", "rejected"], "Статус");
  res.json({ user: await store.setUserStatus(req.params.id, status) });
});

app.patch("/api/users/:id/role", adminOnly, async (req, res) => {
  if (req.params.id === req.user.id) {
    throw new HttpError(400, "Не можете да промените ролята си.");
  }
  const role = oneOf(req.body.role, store.roles, "Роля");
  res.json({ user: await store.setUserRole(req.params.id, role) });
});

app.delete("/api/users/:id", adminOnly, async (req, res) => {
  if (req.params.id === req.user.id) {
    throw new HttpError(400, "Не можете да изтриете собствения си профил.");
  }
  res.json(await store.deleteUser(req.params.id));
});

// Animals
app.get("/api/animals", async (_req, res) => {
  res.json(await store.listAnimals());
});

app.get("/api/animals/:id", async (req, res) => {
  res.json(await store.getAnimal(idValue(req.params.id, "животно")));
});

app.post("/api/animals", adminOnly, async (req, res) => {
  res.status(201).json(await store.createAnimal(animalData(req.body)));
});

app.put("/api/animals/:id", adminOnly, async (req, res) => {
  res.json(await store.updateAnimal(idValue(req.params.id, "животно"), animalData(req.body)));
});

app.delete("/api/animals/:id", adminOnly, async (req, res) => {
  res.json(await store.deleteAnimal(idValue(req.params.id, "животно")));
});

app.post("/api/animals/:id/view", async (req, res) => {
  res.json(await store.incrementViews(idValue(req.params.id, "животно")));
});

// Favorites
app.get("/api/favorites", requireAuth, async (req, res) => {
  res.json(await store.listFavorites(req.user.id));
});

app.post("/api/favorites", requireAuth, async (req, res) => {
  const animalId = idValue(req.body.animalId, "животно");
  res.status(201).json(await store.addFavorite(req.user.id, animalId));
});

app.delete("/api/favorites/:animalId", requireAuth, async (req, res) => {
  const animalId = idValue(req.params.animalId, "животно");
  res.json(await store.removeFavorite(req.user.id, animalId));
});

// Adoption requests
app.get("/api/requests/mine", requireAuth, async (req, res) => {
  res.json(await store.listMyRequests(req.user.id));
});

app.post("/api/requests", adopterOnly, async (req, res) => {
  res.status(201).json(await store.createRequest(req.user.id, requestData(req.body)));
});

app.get("/api/requests", adminOnly, async (_req, res) => {
  res.json(await store.listRequests());
});

app.patch("/api/requests/:id/status", adminOnly, async (req, res) => {
  const status = oneOf(req.body.status, ["Approved", "Rejected"], "Статус");
  res.json(await store.updateRequestStatus(idValue(req.params.id, "заявление"), status));
});

// Notifications
app.get("/api/notifications", requireAuth, async (req, res) => {
  res.json(await store.listNotifications(req.user.id));
});

app.post("/api/notifications/read-all", requireAuth, async (req, res) => {
  res.json(await store.markAllNotificationsRead(req.user.id));
});

app.patch("/api/notifications/:id/read", requireAuth, async (req, res) => {
  res.json(await store.markNotificationRead(req.user.id, idValue(req.params.id, "известие")));
});

// Reports
app.get("/api/stats", adminOnly, async (_req, res) => {
  res.json(await store.getStats());
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API маршрутът не е намерен." });
});

// Serve the built React app when it exists.
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(currentDir, "../client/dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: err.message || "Нещо се обърка." });
});

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT} (${store.isDemo ? "Demo database" : "Supabase"})`);
});
