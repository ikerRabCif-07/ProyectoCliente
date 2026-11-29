import { SERVER } from "../constants";
import type { Rating, RatingInsert } from "../interfaces/rating";
import type { RatingsResponse } from "../interfaces/responses";
import { Http } from "./http";

export class RatingsService {
  #http = new Http();

  async post(rating: RatingInsert): Promise<void> {
    await this.#http.post<unknown, RatingInsert>(`${SERVER}/ratings`, rating);
  }

  async getReceived(id?: number): Promise<Rating[]> {
    const url =
      id === undefined
        ? `${SERVER}/ratings/user/me`
        : `${SERVER}/ratings/user/${id}`;
    const resp = await this.#http.get<RatingsResponse>(url);
    return resp.ratings;
  }
}
