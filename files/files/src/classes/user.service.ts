import { SERVER } from "../constants";
import type { PhotoResponse, UserResponse } from "../interfaces/responses";
import type {
  User,
  UserPasswordEdit,
  UserPhotoEdit,
  UserProfileEdit,
} from "../interfaces/user";
import { Http } from "./http";

export class UserService {
  #http = new Http();

  async getProfile(id?: number): Promise<User> {
    const url =
      id === undefined ? `${SERVER}/users/me` : `${SERVER}/users/${id}`;
    const resp = await this.#http.get<UserResponse>(url);
    return resp.user;
  }

  async saveProfile(name: string, email: string): Promise<void> {
    const data: UserProfileEdit = { name, email };
    await this.#http.put<unknown, UserProfileEdit>(`${SERVER}/users/me`, data);
  }

  async savePhoto(photo: string): Promise<string> {
    const data: UserPhotoEdit = { photo };
    const resp = await this.#http.put<PhotoResponse, UserPhotoEdit>(
      `${SERVER}/users/me/photo`,
      data
    );
    return resp.photo;
  }

  async savePassword(password: string): Promise<void> {
    const data: UserPasswordEdit = { password };
    await this.#http.put<unknown, UserPasswordEdit>(
      `${SERVER}/users/me/password`,
      data
    );
  }
}
