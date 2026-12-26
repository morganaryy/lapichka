import { createClient } from "@supabase/supabase-js";
import { HttpError } from "./http.js";

const REQUEST_SELECT =
  "*, animal:animals(id, name, species, breed, image_url, status), applicant:profiles(id, first_name, last_name, email)";

function mapProfile(row) {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    role: row.role,
    status: row.status,
    phone: row.phone || "",
    city: row.city || "",
    bio: row.bio || "",
    createdAt: row.created_at,
  };
}

function mapAnimal(row) {
  return {
    id: row.id,
    name: row.name,
    species: row.species,
    breed: row.breed,
    gender: row.gender,
    age: row.age,
    size: row.size,
    colors: row.colors,
    description: row.description,
    status: row.status,
    imageUrl: row.image_url,
    gallery: Array.isArray(row.gallery) ? row.gallery : [],
    views: row.views,
    publishedAt: row.published_at,
    createdAt: row.created_at,
  };
}

function mapRequest(row) {
  return {
    id: row.id,
    userId: row.user_id,
    animalId: row.animal_id,
    housing: row.housing,
    experience: row.experience,
    comment: row.comment || "",
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    animal: row.animal
      ? {
          id: row.animal.id,
          name: row.animal.name,
          species: row.animal.species,
          breed: row.animal.breed,
          imageUrl: row.animal.image_url,
          status: row.animal.status,
        }
      : null,
    applicant: row.applicant
      ? {
          id: row.applicant.id,
          firstName: row.applicant.first_name,
          lastName: row.applicant.last_name,
          email: row.applicant.email,
        }
      : null,
  };
}

function mapNotification(row) {
  return {
    id: row.id,
    userId: row.user_id,
    message: row.message,
    animalId: row.animal_id,
    requestId: row.request_id,
    isRead: row.is_read,
    createdAt: row.created_at,
  };
}

function fail(error, fallback = "Нещо се обърка. Моля, опитайте отново.") {
  console.error(error);
  throw new HttpError(400, error?.message || fallback);
}

export function createSupabaseStore({ url, anonKey, serviceKey, clientUrl }) {
  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  function signInClient() {
    return createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }

  async function getProfile(userId) {
    const { data, error } = await admin.from("profiles").select("*").eq("id", userId).maybeSingle();
    if (error) fail(error);
    return data;
  }

  async function getRequestRow(requestId) {
    const { data, error } = await admin
      .from("adoption_requests")
      .select(REQUEST_SELECT)
      .eq("id", requestId)
      .maybeSingle();
    if (error) fail(error);
    if (!data) throw new HttpError(404, "Заявлението не е намерено.");
    return data;
  }

  async function loadAnimal(animalId) {
    const { data, error } = await admin.from("animals").select("*").eq("id", animalId).maybeSingle();
    if (error) fail(error);
    if (!data) throw new HttpError(404, "Животното не е намерено.");
    return mapAnimal(data);
  }

  return {
    isDemo: false,
    roles: ["admin", "user"],

    async login(email, password) {
      const { data, error } = await signInClient().auth.signInWithPassword({ email, password });
      if (error) throw new HttpError(401, "Невалиден имейл или парола.");

      const profile = await getProfile(data.user.id);
      if (!profile) {
        throw new HttpError(403, "Профилът ви не беше намерен. Моля, свържете се с администратор.");
      }
      if (profile.status === "pending") {
        throw new HttpError(403, "Профилът ви очаква одобрение от администратор.");
      }
      if (profile.status === "rejected") {
        throw new HttpError(403, "Регистрацията ви не беше одобрена. Моля, свържете се с приюта.");
      }

      return { token: data.session.access_token, user: mapProfile(profile) };
    },

    async register({ firstName, lastName, email, password }) {
      const { data: existing } = await admin
        .from("profiles")
        .select("id")
        .eq("email", email)
        .maybeSingle();
      if (existing) throw new HttpError(409, "Вече съществува профил с този имейл.");

      const { data: created, error: authError } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { first_name: firstName, last_name: lastName },
      });

      if (authError) {
        const status = authError.message.toLowerCase().includes("already") ? 409 : 400;
        throw new HttpError(status, authError.message);
      }

      const { error: profileError } = await admin.from("profiles").insert({
        id: created.user.id,
        first_name: firstName,
        last_name: lastName,
        email,
        role: "user",
        status: "pending",
      });

      if (profileError) {
        await admin.auth.admin.deleteUser(created.user.id);
        fail(profileError);
      }

      return { message: "Профилът е създаден. Администратор ще прегледа регистрацията ви скоро." };
    },

    async getUser(token) {
      if (!token) return null;
      const { data, error } = await admin.auth.getUser(token);
      if (error || !data.user) return null;

      const profile = await getProfile(data.user.id);
      if (!profile || profile.status !== "active") return null;
      return mapProfile(profile);
    },

    async logout() {
      return { message: "Излязохте от профила си." };
    },

    async forgotPassword(email) {
      const { data: profile } = await admin
        .from("profiles")
        .select("id")
        .eq("email", email)
        .eq("status", "active")
        .maybeSingle();
      if (!profile) return null;

      const { data, error } = await admin.auth.admin.generateLink({
        type: "recovery",
        email,
        options: { redirectTo: `${clientUrl}/reset-password` },
      });

      if (error) {
        console.error("Password recovery link error:", error.message);
        return null;
      }
      return data.properties?.action_link || null;
    },

    async resetPassword({ accessToken, password }) {
      if (!accessToken) throw new HttpError(400, "Тази връзка за възстановяване е невалидна или е изтекла.");

      const { data, error } = await admin.auth.getUser(accessToken);
      if (error || !data.user) {
        throw new HttpError(400, "Тази връзка за възстановяване е невалидна или е изтекла.");
      }

      const profile = await getProfile(data.user.id);
      if (!profile || profile.status !== "active") {
        throw new HttpError(400, "Тази връзка за възстановяване е невалидна или е изтекла.");
      }

      const { error: updateError } = await admin.auth.admin.updateUserById(data.user.id, { password });
      if (updateError) fail(updateError);

      return { message: "Паролата ви е обновена. Вече можете да влезете." };
    },

    async updateProfile(userId, updates) {
      const { data, error } = await admin
        .from("profiles")
        .update({
          first_name: updates.firstName,
          last_name: updates.lastName,
          phone: updates.phone,
          city: updates.city,
          bio: updates.bio,
        })
        .eq("id", userId)
        .select("*")
        .maybeSingle();
      if (error) fail(error);
      if (!data) throw new HttpError(404, "Потребителят не е намерен.");
      return mapProfile(data);
    },

    async listUsers() {
      const { data, error } = await admin
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) fail(error);
      return (data || []).map(mapProfile);
    },

    async setUserStatus(userId, status) {
      const { data, error } = await admin
        .from("profiles")
        .update({ status })
        .eq("id", userId)
        .select("*")
        .maybeSingle();
      if (error) fail(error);
      if (!data) throw new HttpError(404, "Потребителят не е намерен.");
      return mapProfile(data);
    },

    async setUserRole(userId, role) {
      const { data, error } = await admin
        .from("profiles")
        .update({ role })
        .eq("id", userId)
        .select("*")
        .maybeSingle();
      if (error) fail(error);
      if (!data) throw new HttpError(404, "Потребителят не е намерен.");
      return mapProfile(data);
    },

    async deleteUser(userId) {
      const { error } = await admin.auth.admin.deleteUser(userId);
      if (error) {
        const { error: profileError } = await admin.from("profiles").delete().eq("id", userId);
        if (profileError) fail(profileError);
      }
      return { message: "Потребителят е премахнат." };
    },

    async listAnimals() {
      const { data, error } = await admin
        .from("animals")
        .select("*")
        .order("published_at", { ascending: false });
      if (error) fail(error);
      return (data || []).map(mapAnimal);
    },

    async getAnimal(animalId) {
      return loadAnimal(animalId);
    },

    async createAnimal(data) {
      const { data: row, error } = await admin
        .from("animals")
        .insert({
          name: data.name,
          species: data.species,
          breed: data.breed,
          gender: data.gender,
          age: data.age,
          size: data.size,
          colors: data.colors,
          description: data.description,
          status: data.status,
          image_url: data.imageUrl,
          gallery: data.gallery,
        })
        .select("*")
        .single();
      if (error) fail(error);
      return mapAnimal(row);
    },

    async updateAnimal(animalId, data) {
      const { data: row, error } = await admin
        .from("animals")
        .update({
          name: data.name,
          species: data.species,
          breed: data.breed,
          gender: data.gender,
          age: data.age,
          size: data.size,
          colors: data.colors,
          description: data.description,
          status: data.status,
          image_url: data.imageUrl,
          gallery: data.gallery,
        })
        .eq("id", animalId)
        .select("*")
        .maybeSingle();
      if (error) fail(error);
      if (!row) throw new HttpError(404, "Животното не е намерено.");

      if (data.status === "Adopted") {
        const { error: requestsError } = await admin
          .from("adoption_requests")
          .update({ status: "Rejected", updated_at: new Date().toISOString() })
          .eq("animal_id", animalId)
          .eq("status", "Pending");
        if (requestsError) fail(requestsError);
      }

      return mapAnimal(row);
    },

    async deleteAnimal(animalId) {
      const { data, error } = await admin.from("animals").delete().eq("id", animalId).select("id");
      if (error) fail(error);
      if (!data?.length) throw new HttpError(404, "Животното не е намерено.");
      return { message: "Обявата е изтрита." };
    },

    async incrementViews(animalId) {
      const animal = await getAnimal(animalId);
      const { error } = await admin
        .from("animals")
        .update({ views: animal.views + 1 })
        .eq("id", animalId);
      if (error) fail(error);
      return { views: animal.views + 1 };
    },

    async listFavorites(userId) {
      const { data, error } = await admin
        .from("favorites")
        .select("created_at, animal:animals(*)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) fail(error);
      return (data || []).filter((row) => row.animal).map((row) => mapAnimal(row.animal));
    },

    async addFavorite(userId, animalId) {
      await loadAnimal(animalId);
      const { error } = await admin
        .from("favorites")
        .upsert({ user_id: userId, animal_id: animalId }, { onConflict: "user_id,animal_id", ignoreDuplicates: true });
      if (error) fail(error);
      return { message: "Добавено в любими." };
    },

    async removeFavorite(userId, animalId) {
      const { error } = await admin
        .from("favorites")
        .delete()
        .eq("user_id", userId)
        .eq("animal_id", animalId);
      if (error) fail(error);
      return { message: "Премахнато от любими." };
    },

    async createRequest(userId, data) {
      const animal = await loadAnimal(data.animalId);
      if (animal.status === "Adopted") {
        throw new HttpError(409, "Това животно вече е осиновено.");
      }

      const { data: existing, error: existingError } = await admin
        .from("adoption_requests")
        .select("id")
        .eq("user_id", userId)
        .eq("animal_id", animal.id)
        .in("status", ["Pending", "Approved"])
        .limit(1);
      if (existingError) fail(existingError);
      if (existing?.length) {
        throw new HttpError(409, "Вече имате активна заявка за това животно.");
      }

      const profile = await getProfile(userId);
      const { data: inserted, error } = await admin
        .from("adoption_requests")
        .insert({
          user_id: userId,
          animal_id: animal.id,
          housing: data.housing,
          experience: data.experience,
          comment: data.comment,
          status: "Pending",
        })
        .select("id")
        .single();
      if (error) fail(error);

      try {
        const { data: admins } = await admin
          .from("profiles")
          .select("id")
          .eq("role", "admin")
          .eq("status", "active");

        if (admins?.length) {
          const message = `Нова заявка за осиновяване на ${animal.name} от ${profile.first_name} ${profile.last_name}.`;
          const { error: notifyError } = await admin.from("notifications").insert(
            admins.map((item) => ({
              user_id: item.id,
              message,
              animal_id: animal.id,
              request_id: inserted.id,
            })),
          );
          if (notifyError) console.error("Notification error:", notifyError.message);
        }
      } catch (notifyFailure) {
        console.error("Notification error:", notifyFailure);
      }

      return mapRequest(await getRequestRow(inserted.id));
    },

    async listMyRequests(userId) {
      const { data, error } = await admin
        .from("adoption_requests")
        .select(REQUEST_SELECT)
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) fail(error);
      return (data || []).map(mapRequest);
    },

    async listRequests() {
      const { data, error } = await admin
        .from("adoption_requests")
        .select(REQUEST_SELECT)
        .order("created_at", { ascending: false });
      if (error) fail(error);
      return (data || []).map(mapRequest);
    },

    async updateRequestStatus(requestId, status) {
      const { data: request, error } = await admin
        .from("adoption_requests")
        .select("*")
        .eq("id", requestId)
        .maybeSingle();
      if (error) fail(error);
      if (!request) throw new HttpError(404, "Заявлението не е намерено.");
      if (request.status !== "Pending") {
        throw new HttpError(409, "По това заявление вече е взето решение.");
      }

      const now = new Date().toISOString();

      if (status === "Approved") {
        const animal = await loadAnimal(request.animal_id);
        if (animal.status === "Adopted") {
          throw new HttpError(409, "Това животно вече е осиновено.");
        }

        const { data: updatedAnimals, error: animalError } = await admin
          .from("animals")
          .update({ status: "Adopted" })
          .eq("id", animal.id)
          .eq("status", "Available")
          .select("id");
        if (animalError) fail(animalError);
        if (!updatedAnimals?.length) throw new HttpError(409, "Това животно вече е осиновено.");

        const { error: requestError } = await admin
          .from("adoption_requests")
          .update({ status: "Approved", updated_at: now })
          .eq("id", requestId);
        if (requestError) fail(requestError);

        const { error: othersError } = await admin
          .from("adoption_requests")
          .update({ status: "Rejected", updated_at: now })
          .eq("animal_id", animal.id)
          .eq("status", "Pending")
          .neq("id", requestId);
        if (othersError) fail(othersError);
      } else {
        const { error: requestError } = await admin
          .from("adoption_requests")
          .update({ status: "Rejected", updated_at: now })
          .eq("id", requestId);
        if (requestError) fail(requestError);
      }

      return mapRequest(await getRequestRow(requestId));
    },

    async listNotifications(userId) {
      const { data, error } = await admin
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) fail(error);
      return (data || []).map(mapNotification);
    },

    async markNotificationRead(userId, notificationId) {
      const { error } = await admin
        .from("notifications")
        .update({ is_read: true })
        .eq("id", notificationId)
        .eq("user_id", userId);
      if (error) fail(error);
      return { message: "Известието е отбелязано като прочетено." };
    },

    async markAllNotificationsRead(userId) {
      const { error } = await admin
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId)
        .eq("is_read", false);
      if (error) fail(error);
      return { message: "Всички известия са отбелязани като прочетени." };
    },

    async getStats() {
      const [animalsResult, requestsResult, usersResult] = await Promise.all([
        admin.from("animals").select("*").order("views", { ascending: false }),
        admin.from("adoption_requests").select("id, status"),
        admin.from("profiles").select("id, status"),
      ]);
      if (animalsResult.error) fail(animalsResult.error);
      if (requestsResult.error) fail(requestsResult.error);
      if (usersResult.error) fail(usersResult.error);

      const animals = (animalsResult.data || []).map(mapAnimal);
      const requests = requestsResult.data || [];
      const users = usersResult.data || [];
      const adopted = animals.filter((item) => item.status === "Adopted");

      const speciesCounts = new Map();
      for (const animal of adopted) {
        speciesCounts.set(animal.species, (speciesCounts.get(animal.species) || 0) + 1);
      }

      return {
        totalAnimals: animals.length,
        availableAnimals: animals.length - adopted.length,
        adoptedAnimals: adopted.length,
        activeApplications: requests.filter((item) => item.status === "Pending").length,
        totalApplications: requests.length,
        totalUsers: users.length,
        pendingUsers: users.filter((item) => item.status === "pending").length,
        mostViewed: animals.slice(0, 5).map((item) => ({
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
