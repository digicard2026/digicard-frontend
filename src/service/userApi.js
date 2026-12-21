import { GET_METHOD_NO_AUTH, USER_URL } from "../utility/constants";
import { parseJsonSafely } from "../utility/errorHandler";

export async function verifyUser(values) {
  const response = await fetch(`${USER_URL}/verify-user`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(values),
  });

  const data = await parseJsonSafely(response);
  return { response, data };
}

export async function register(values) {
  const response = await fetch(`${USER_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(values),
  });

  const data = await parseJsonSafely(response);
  return { response, data };
}

export async function registerForm(values) {
  const response = await fetch(`${USER_URL}/registerForm`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(values),
  });
  const data = await parseJsonSafely(response);
  return { response, data };
}

export async function getUserById(user_id) {
  try {
    const response = await fetch(`${USER_URL}/${user_id}`, GET_METHOD_NO_AUTH);
    const data = await parseJsonSafely(response);
    return { response, data };
  } catch (error) {
    console.error("Error in getUserById:", error);
    throw error;
  }
}

export async function updateUserById(user_id, updatedData) {
  try {
    const response = await fetch(`${USER_URL}/${user_id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedData),
    });

    const data = await parseJsonSafely(response);
    if (!response.ok) {
      throw new Error(
        data?.error || data?.message || `HTTP error! status: ${response.status}`
      );
    }

    return { response, data };
  } catch (error) {
    console.error("Error in updateUserById:", error);
    throw error;
  }
}

export async function uploadFile(file, user_id) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("user_id", user_id);

  try {
    const response = await fetch(`${USER_URL}/upload`, {
      method: "POST",
      body: formData,
    });

    const data = await parseJsonSafely(response);
    if (!response.ok) {
      throw new Error(
        data?.error || data?.message || `HTTP error! status: ${response.status}`
      );
    }

    return data;
  } catch (error) {
    console.error("Error uploading file:", error);
    throw error;
  }
}

export async function getUserProfile(user_id) {
  try {
    let response = await fetch(
      `${USER_URL}/profile/${user_id}`,
      GET_METHOD_NO_AUTH
    );

    if (!response.ok && response.status === 404) {
      response = await fetch(`${USER_URL}/${user_id}`, GET_METHOD_NO_AUTH);
    }

    const data = await parseJsonSafely(response);
    if (!response.ok) {
      throw new Error(
        data?.error || data?.message || `HTTP error! status: ${response.status}`
      );
    }

    return { response, data };
  } catch (error) {
    console.error("Error in getUserProfile:", error);
    throw error;
  }
}

export const resendVerificationEmail = async (email) => {
  const response = await fetch(`${USER_URL}/resend-verification-email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  const data = await parseJsonSafely(response);
  return { response, data };
};
