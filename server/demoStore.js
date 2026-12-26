import crypto from "node:crypto";
import { HttpError } from "./http.js";

const ROLES = ["admin", "user"];

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = crypto.scryptSync(password, salt, 64);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

function publicUser(user) {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

function pet(id, { daysAgo: ageInDays, ...details }) {
  const publishedAt = daysAgo(ageInDays);
  return {
    id,
    ...details,
    status: details.status || "Available",
    gallery: details.gallery || [details.imageUrl],
    views: details.views || 0,
    publishedAt,
    createdAt: publishedAt,
  };
}

export function createDemoStore(clientUrl) {
  const roles = [...ROLES];

  let users = [
    {
      id: "u-admin",
      firstName: "Мая",
      lastName: "Томпсън",
      email: "admin@pawhaven.local",
      passwordHash: hashPassword("admin123"),
      role: "admin",
      status: "active",
      phone: "(555) 010-1001",
      city: "Портланд, Орегон",
      bio: "Координатор на приюта в PawHaven. Помагам на всяко спасено животно да намери любящ дом.",
      createdAt: daysAgo(90),
    },
    {
      id: "u-adopter",
      firstName: "Моргет",
      lastName: "Абрахамов",
      email: "adopter@example.com",
      passwordHash: hashPassword("adopter123"),
      role: "user",
      status: "active",
      phone: "(555) 010-2002",
      city: "Бивъртън, Орегон",
      bio: "Любител на животните, който търси нов най-добър приятел за осиновяване.",
      createdAt: daysAgo(45),
    },
    {
      id: "u-jamie",
      firstName: "Джейми",
      lastName: "Ривера",
      email: "jamie@example.com",
      passwordHash: hashPassword("jamie123"),
      role: "user",
      status: "active",
      phone: "(555) 010-3003",
      city: "Грешам, Орегон",
      bio: "Опитен собственик на домашни любимци с слабост към спасените животни.",
      createdAt: daysAgo(30),
    },
    {
      id: "u-pending",
      firstName: "Джордан",
      lastName: "Лий",
      email: "pending@example.com",
      passwordHash: hashPassword("pending123"),
      role: "user",
      status: "pending",
      phone: "",
      city: "Хилсбъро, Орегон",
      bio: "",
      createdAt: daysAgo(1),
    },
  ];

  let animals = [
    pet(1, {
      name: "Бела",
      species: "Куче",
      breed: "Златист ретрийвър",
      gender: "Female",
      age: 3,
      size: "Large",
      colors: "Златист",
      description:
        "Бела е изпълнена със слънце момиче, което обича всички, които срещне. Тя се разхожда прекрасно на каишка, знае основни команди и с радост би прекарала целия ден в игра с топка.",
      imageUrl: "/images/pets/bella-1.jpg",
      gallery: ["/images/pets/bella-1.jpg", "/images/pets/bella-2.jpg", "/images/pets/bella-3.jpg"],
      views: 248,
      daysAgo: 1,
    }),
    pet(2, {
      name: "Анче",
      species: "Котка",
      breed: "Домашна късокосместа",
      gender: "Female",
      age: 2,
      size: "Small",
      colors: "Оранжево и бяло",
      description: "Анче Иванова",
      imageUrl: "/images/pets/milo-1.jpg",
      gallery: ["/images/pets/milo-1.jpg", "/images/pets/milo-2.jpg", "/images/pets/milo-3.jpg"],
      views: 312,
      daysAgo: 2,
    }),
    pet(3, {
      name: "Амин",
      species: "Котка",
      breed: "Сноушу",
      gender: "Female",
      age: 1,
      size: "Small",
      colors: "Кремаво и бяло",
      description: "молитва",
      imageUrl: "/images/pets/luna-1.jpg",
      gallery: ["/images/pets/luna-1.jpg", "/images/pets/luna-2.jpg"],
      views: 198,
      status: "Adopted",
      daysAgo: 14,
    }),
    pet(4, {
      name: "Путе",
      species: "Куче",
      breed: "Австралийска овчарка",
      gender: "Male",
      age: 4,
      size: "Medium",
      colors: "Кафяво и бяло",
      description: "падна",
      imageUrl: "/images/pets/rocky-1.jpg",
      gallery: ["/images/pets/rocky-1.jpg", "/images/pets/rocky-2.jpg"],
      views: 421,
      daysAgo: 9,
    }),
    pet(5, {
      name: "Дейзи",
      species: "Заек",
      breed: "Холандски лоп",
      gender: "Female",
      age: 1,
      size: "Small",
      colors: "Кремаво",
      description:
        "Дейзи е сладък заек с увиснали уши, който обича свежо сено, зелени листа и тихи гушкания. Тя е приучена към тоалетна и търси спокоен дом на закрито.",
      imageUrl: "/images/pets/daisy-1.jpg",
      gallery: ["/images/pets/daisy-1.jpg", "/images/pets/daisy-2.jpg"],
      views: 156,
      daysAgo: 3,
    }),
    pet(6, {
      name: "Чарли",
      species: "Куче",
      breed: "Бийгъл",
      gender: "Male",
      age: 4,
      size: "Medium",
      colors: "Трицветен",
      description:
        "Чарли е приятелско бийгълче с нос за приключения и златно сърце. Той обича да души из двора, да се гушка на дивана и да си създава нови приятели.",
      imageUrl: "/images/pets/charlie-1.jpg",
      gallery: ["/images/pets/charlie-1.jpg", "/images/pets/charlie-2.jpg"],
      views: 287,
      daysAgo: 5,
    }),
    pet(7, {
      name: "Олив",
      species: "Котка",
      breed: "Британска късокосместа",
      gender: "Female",
      age: 6,
      size: "Medium",
      colors: "Синьо сиво",
      description:
        "Олив е спокойна и независима дама, която цени простите неща в живота: меко легло, топло скут и вечеря, сервирана навреме. Би предпочела тих дом без малки деца.",
      imageUrl: "/images/pets/olive-1.jpg",
      gallery: ["/images/pets/olive-1.jpg", "/images/pets/olive-2.jpg"],
      views: 143,
      daysAgo: 6,
    }),
    pet(8, {
      name: "Кости",
      species: "Заек",
      breed: "Смесена порода",
      gender: "Female",
      age: 2,
      size: "Small",
      colors: "Бяло",
      description: "нямаме коне",
      imageUrl: "/images/pets/coco-1.jpg",
      gallery: ["/images/pets/coco-1.jpg"],
      views: 134,
      status: "Adopted",
      daysAgo: 16,
    }),
    pet(9, {
      name: "Макс",
      species: "Куче",
      breed: "Лабрадор ретрийвър",
      gender: "Male",
      age: 8,
      size: "Large",
      colors: "Шоколадово",
      description:
        "Макс е нежен възрастен пес с още много любов за даване. Той е приучен към дома, спокоен е с деца и е най-щастлив, когато лежи в краката ви след кратка и лека разходка.",
      imageUrl: "/images/pets/max-1.jpg",
      gallery: ["/images/pets/max-1.jpg", "/images/pets/max-2.jpg"],
      views: 365,
      daysAgo: 11,
    }),
    pet(10, {
      name: "Киви",
      species: "Птица",
      breed: "Зеленоушка папагал",
      gender: "Male",
      age: 3,
      size: "Small",
      colors: "Зелено и жълто",
      description:
        "Киви е ярко малко папагалче с голяма личност. Обича да си говори с отражението си, да играе с играчки за ровене и да прекарва време извън клетката с хора, на които вярва.",
      imageUrl: "/images/pets/kiwi-1.jpg",
      gallery: ["/images/pets/kiwi-1.jpg"],
      views: 112,
      daysAgo: 7,
    }),
    pet(11, {
      name: "Нала",
      species: "Котка",
      breed: "Смесена порода Мейн куун",
      gender: "Female",
      age: 5,
      size: "Large",
      colors: "Кафяво тигрирано",
      description:
        "Нала е пухкава, непринудена котка, която смята, че е кралска особа. Обича да я разресват, да гледа птици от прозореца и да поздравява хората си с тихо чуруликане.",
      imageUrl: "/images/pets/nala-1.jpg",
      gallery: ["/images/pets/nala-1.jpg", "/images/pets/nala-2.jpg"],
      views: 229,
      daysAgo: 4,
    }),
    pet(12, {
      name: "Фъстък",
      species: "Хамстер",
      breed: "Сирийски хамстер",
      gender: "Male",
      age: 1,
      size: "Small",
      colors: "Златисто и бяло",
      description:
        "Фъстък е зает малък хамстер, който обича да копае, да тича в колелото си и да складира лакомства. Лесен е за грижи и е чудесен първи домашен любимец.",
      imageUrl: "/images/pets/peanut-1.jpg",
      gallery: ["/images/pets/peanut-1.jpg"],
      views: 98,
      daysAgo: 8,
    }),
  ];

  let requests = [
    {
      id: 1,
      userId: "u-adopter",
      animalId: 3,
      housing: "Апартамент със защитен балкон и много слънчеви первази.",
      experience: "Израснах с две котки и през последните три години се грижех за котката на съквартиранта си.",
      comment: "Амин изглежда като нежна душа и бих искал да ѝ дам спокоен и любящ дом.",
      status: "Approved",
      createdAt: daysAgo(13),
      updatedAt: daysAgo(11),
    },
    {
      id: 2,
      userId: "u-adopter",
      animalId: 6,
      housing: "Нает двустаен апартамент с ограден двор и кучешки парк наблизо.",
      experience: "Имах бийгъл, докато растях, и през последните две години гледам кучета на приятели.",
      comment: "Бихме искали да дадем на Чарли търпелив и активен дом с ежедневни разходки.",
      status: "Pending",
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      id: 3,
      userId: "u-jamie",
      animalId: 8,
      housing: "Еднофамилна къща с ограден двор и тихо вътрешно пространство за заек.",
      experience: "Отглеждам зайци от пет години и в момента съм доброволец в приют за дребни животни.",
      comment: "Кости би била чудесна спътничка за нашето семейство.",
      status: "Approved",
      createdAt: daysAgo(16),
      updatedAt: daysAgo(15),
    },
    {
      id: 4,
      userId: "u-jamie",
      animalId: 11,
      housing: "Къща с мрежест веранден кът и много уютни места за дрямка на котка.",
      experience: "Имал съм котки цял живот, включително дългокосместа смесена порода Мейн куун.",
      comment: "Нала изглежда идеално подходяща за нашия дом.",
      status: "Pending",
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
  ];

  let favorites = [
    { id: 1, userId: "u-adopter", animalId: 1, createdAt: daysAgo(4) },
    { id: 2, userId: "u-adopter", animalId: 3, createdAt: daysAgo(12) },
    { id: 3, userId: "u-adopter", animalId: 5, createdAt: daysAgo(2) },
    { id: 4, userId: "u-jamie", animalId: 2, createdAt: daysAgo(3) },
  ];

  let notifications = [
    {
      id: 1,
      userId: "u-admin",
      message: "Нова заявка за осиновяване на Кости от Джейми Ривера.",
      animalId: 8,
      requestId: 3,
      isRead: true,
      createdAt: daysAgo(16),
    },
    {
      id: 2,
      userId: "u-admin",
      message: "Нова заявка за осиновяване на Амин от Моргет Абрахамов.",
      animalId: 3,
      requestId: 1,
      isRead: true,
      createdAt: daysAgo(13),
    },
    {
      id: 3,
      userId: "u-admin",
      message: "Нова заявка за осиновяване на Нала от Джейми Ривера.",
      animalId: 11,
      requestId: 4,
      isRead: false,
      createdAt: daysAgo(2),
    },
    {
      id: 4,
      userId: "u-admin",
      message: "Нова заявка за осиновяване на Чарли от Моргет Абрахамов.",
      animalId: 6,
      requestId: 2,
      isRead: false,
      createdAt: daysAgo(1),
    },
  ];

  const sessions = new Map();
  const resetTokens = new Map();
  let nextAnimalId = 13;
  let nextRequestId = 5;
  let nextFavoriteId = 5;
  let nextNotificationId = 5;

  function requireUser(userId) {
    const user = users.find((item) => item.id === userId);
    if (!user) throw new HttpError(404, "Потребителят не е намерен.");
    return user;
  }

  function findAnimal(animalId) {
    const animal = animals.find((item) => item.id === Number(animalId));
    if (!animal) throw new HttpError(404, "Животното не е намерено.");
    return animal;
  }

  function enrichRequest(request) {
    const animal = animals.find((item) => item.id === request.animalId);
    const user = users.find((item) => item.id === request.userId);
    return {
      ...request,
      animal: animal
        ? { id: animal.id, name: animal.name, species: animal.species, breed: animal.breed, imageUrl: animal.imageUrl, status: animal.status }
        : null,
      applicant: user
        ? { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email }
        : null,
    };
  }

  return {
    isDemo: true,
    roles,

    async login(email, password) {
      const user = users.find((item) => item.email === email);
      if (!user || !verifyPassword(password, user.passwordHash)) {
        throw new HttpError(401, "Невалиден имейл или парола.");
      }
      if (user.status === "pending") {
        throw new HttpError(403, "Профилът ви очаква одобрение от администратор.");
      }
      if (user.status === "rejected") {
        throw new HttpError(403, "Регистрацията ви не беше одобрена. Моля, свържете се с приюта.");
      }

      const token = crypto.randomUUID();
      sessions.set(token, user.id);
      return { token, user: publicUser(user) };
    },

    async register({ firstName, lastName, email, password }) {
      if (users.some((item) => item.email === email)) {
        throw new HttpError(409, "Вече съществува профил с този имейл.");
      }

      users.push({
        id: crypto.randomUUID(),
        firstName,
        lastName,
        email,
        passwordHash: hashPassword(password),
        role: "user",
        status: "pending",
        phone: "",
        city: "",
        bio: "",
        createdAt: new Date().toISOString(),
      });

      return { message: "Профилът е създаден. Администратор ще прегледа регистрацията ви скоро." };
    },

    async getUser(token) {
      if (!token) return null;
      const userId = sessions.get(token);
      if (!userId) return null;
      const user = users.find((item) => item.id === userId);
      if (!user || user.status !== "active") return null;
      return publicUser(user);
    },

    async logout(token) {
      if (token) sessions.delete(token);
    },

    async forgotPassword(email) {
      const user = users.find((item) => item.email === email && item.status === "active");
      if (!user) return null;

      const token = crypto.randomUUID();
      resetTokens.set(token, { userId: user.id, expiresAt: Date.now() + 30 * 60 * 1000 });
      return `${clientUrl}/reset-password?token=${token}`;
    },

    async resetPassword({ token, password }) {
      const entry = resetTokens.get(token);
      if (!entry || entry.expiresAt < Date.now()) {
        throw new HttpError(400, "Тази връзка за възстановяване е невалидна или е изтекла.");
      }

      const user = requireUser(entry.userId);
      user.passwordHash = hashPassword(password);
      resetTokens.delete(token);

      for (const [sessionToken, userId] of sessions.entries()) {
        if (userId === user.id) sessions.delete(sessionToken);
      }

      return { message: "Паролата ви е обновена. Вече можете да влезете." };
    },

    async updateProfile(userId, updates) {
      const user = requireUser(userId);
      Object.assign(user, updates);
      return publicUser(user);
    },

    async listUsers() {
      return [...users]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map(publicUser);
    },

    async setUserStatus(userId, status) {
      const user = requireUser(userId);
      user.status = status;
      if (status !== "active") {
        for (const [token, id] of sessions.entries()) {
          if (id === userId) sessions.delete(token);
        }
      }
      return publicUser(user);
    },

    async setUserRole(userId, role) {
      const user = requireUser(userId);
      user.role = role;
      return publicUser(user);
    },

    async deleteUser(userId) {
      requireUser(userId);
      users = users.filter((item) => item.id !== userId);
      requests = requests.filter((item) => item.userId !== userId);
      favorites = favorites.filter((item) => item.userId !== userId);
      notifications = notifications.filter((item) => item.userId !== userId);
      for (const [token, id] of sessions.entries()) {
        if (id === userId) sessions.delete(token);
      }
      return { message: "Потребителят е премахнат." };
    },

    async listAnimals() {
      return [...animals].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    },

    async getAnimal(animalId) {
      return { ...findAnimal(animalId) };
    },

    async createAnimal(data) {
      const now = new Date().toISOString();
      const animal = {
        id: nextAnimalId++,
        ...data,
        views: 0,
        publishedAt: now,
        createdAt: now,
      };
      animals.push(animal);
      return { ...animal };
    },

    async updateAnimal(animalId, data) {
      const animal = findAnimal(animalId);
      const wasAvailable = animal.status === "Available";
      Object.assign(animal, data);

      if (wasAvailable && animal.status === "Adopted") {
        const now = new Date().toISOString();
        for (const request of requests) {
          if (request.animalId === animal.id && request.status === "Pending") {
            request.status = "Rejected";
            request.updatedAt = now;
          }
        }
      }

      return { ...animal };
    },

    async deleteAnimal(animalId) {
      findAnimal(animalId);
      animals = animals.filter((item) => item.id !== Number(animalId));
      requests = requests.filter((item) => item.animalId !== Number(animalId));
      favorites = favorites.filter((item) => item.animalId !== Number(animalId));
      notifications = notifications.map((item) =>
        item.animalId === Number(animalId) ? { ...item, animalId: null } : item,
      );
      return { message: "Обявата е изтрита." };
    },

    async incrementViews(animalId) {
      const animal = findAnimal(animalId);
      animal.views += 1;
      return { views: animal.views };
    },

    async listFavorites(userId) {
      return favorites
        .filter((item) => item.userId === userId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map((item) => animals.find((animal) => animal.id === item.animalId))
        .filter(Boolean)
        .map((animal) => ({ ...animal }));
    },

    async addFavorite(userId, animalId) {
      findAnimal(animalId);
      const exists = favorites.some((item) => item.userId === userId && item.animalId === Number(animalId));
      if (!exists) {
        favorites.push({
          id: nextFavoriteId++,
          userId,
          animalId: Number(animalId),
          createdAt: new Date().toISOString(),
        });
      }
      return { message: "Добавено в любими." };
    },

    async removeFavorite(userId, animalId) {
      favorites = favorites.filter(
        (item) => !(item.userId === userId && item.animalId === Number(animalId)),
      );
      return { message: "Премахнато от любими." };
    },

    async createRequest(userId, data) {
      const animal = findAnimal(data.animalId);
      if (animal.status === "Adopted") {
        throw new HttpError(409, "Това животно вече е осиновено.");
      }

      const existing = requests.find(
        (item) =>
          item.userId === userId &&
          item.animalId === animal.id &&
          ["Pending", "Approved"].includes(item.status),
      );
      if (existing) {
        throw new HttpError(409, "Вече имате активна заявка за това животно.");
      }

      const user = requireUser(userId);
      const now = new Date().toISOString();
      const request = {
        id: nextRequestId++,
        userId,
        animalId: animal.id,
        housing: data.housing,
        experience: data.experience,
        comment: data.comment,
        status: "Pending",
        createdAt: now,
        updatedAt: now,
      };
      requests.push(request);

      for (const admin of users.filter((item) => item.role === "admin" && item.status === "active")) {
        notifications.push({
          id: nextNotificationId++,
          userId: admin.id,
          message: `Нова заявка за осиновяване на ${animal.name} от ${user.firstName} ${user.lastName}.`,
          animalId: animal.id,
          requestId: request.id,
          isRead: false,
          createdAt: now,
        });
      }

      return enrichRequest(request);
    },

    async listMyRequests(userId) {
      return requests
        .filter((item) => item.userId === userId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map(enrichRequest);
    },

    async listRequests() {
      return [...requests]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map(enrichRequest);
    },

    async updateRequestStatus(requestId, status) {
      const request = requests.find((item) => item.id === Number(requestId));
      if (!request) throw new HttpError(404, "Заявлението не е намерено.");
      if (request.status !== "Pending") {
        throw new HttpError(409, "По това заявление вече е взето решение.");
      }

      const now = new Date().toISOString();

      if (status === "Approved") {
        const animal = findAnimal(request.animalId);
        if (animal.status === "Adopted") {
          throw new HttpError(409, "Това животно вече е осиновено.");
        }
        animal.status = "Adopted";
        for (const other of requests) {
          if (other.id !== request.id && other.animalId === animal.id && other.status === "Pending") {
            other.status = "Rejected";
            other.updatedAt = now;
          }
        }
      }

      request.status = status;
      request.updatedAt = now;
      return enrichRequest(request);
    },

    async listNotifications(userId) {
      return notifications
        .filter((item) => item.userId === userId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map((item) => ({ ...item }));
    },

    async markNotificationRead(userId, notificationId) {
      const notification = notifications.find(
        (item) => item.id === Number(notificationId) && item.userId === userId,
      );
      if (notification) notification.isRead = true;
      return { message: "Известието е отбелязано като прочетено." };
    },

    async markAllNotificationsRead(userId) {
      for (const item of notifications) {
        if (item.userId === userId) item.isRead = true;
      }
      return { message: "Всички известия са отбелязани като прочетени." };
    },

    async getStats() {
      const adopted = animals.filter((item) => item.status === "Adopted");
      const speciesCounts = new Map();
      for (const animal of adopted) {
        speciesCounts.set(animal.species, (speciesCounts.get(animal.species) || 0) + 1);
      }

      return {
        totalAnimals: animals.length,
        availableAnimals: animals.filter((item) => item.status === "Available").length,
        adoptedAnimals: adopted.length,
        activeApplications: requests.filter((item) => item.status === "Pending").length,
        totalApplications: requests.length,
        totalUsers: users.length,
        pendingUsers: users.filter((item) => item.status === "pending").length,
        mostViewed: [...animals]
          .sort((a, b) => b.views - a.views)
          .slice(0, 5)
          .map((item) => ({
            id: item.id,
            name: item.name,
            species: item.species,
            imageUrl: item.imageUrl,
            views: item.views,
            status: item.status,
          })),
        adoptionsBySpecies: [...speciesCounts.entries()]
          .map(([species, count]) => ({ species, count }))
          .sort((a, b) => b.count - a.count || a.species.localeCompare(b.species)),
      };
    },
  };
}
