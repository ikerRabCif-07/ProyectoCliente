import { SERVER } from "../constants";
import type { Product, ProductInsert } from "../interfaces/product";
import type { ProductsFilter } from "../interfaces/products-filter";
import type {
  ProductsResponse,
  SingleProductResponse,
} from "../interfaces/responses";
import { Http } from "./http";

export class ProductsService {
  #http = new Http();

  async getAll(filter: ProductsFilter): Promise<ProductsResponse> {
    const params = new URLSearchParams({
      page: String(filter.page),
      sort: filter.sort,
    });
    if (filter.search) params.append("search", filter.search);
    if (filter.status) {
      params.append("status", filter.status);
      if (filter.user !== undefined) params.append("user", filter.user);
    }
    return await this.#http.get<ProductsResponse>(
      `${SERVER}/products?${params.toString()}`
    );
  }

  async get(id: number): Promise<Product> {
    const resp = await this.#http.get<SingleProductResponse>(
      `${SERVER}/products/${id}`
    );

    return resp.product;
  }

  async post(product: ProductInsert): Promise<Product> {
    const resp = await this.#http.post<SingleProductResponse, ProductInsert>(
      `${SERVER}/products`,
      product
    );
    
    return resp.product;
  }

  async delete(id: number): Promise<void> {
    await this.#http.delete<unknown>(`${SERVER}/products/${id}`);
  }

  async buy(id: number): Promise<void> {
    await this.#http.put<unknown, undefined>(`${SERVER}/products/${id}/buy`);
  }

  async addBookmark(id: number): Promise<void> {
    await this.#http.post<unknown, undefined>(
      `${SERVER}/products/${id}/bookmarks`
    );
  }

  async removeBookmark(id: number): Promise<void> {
    await this.#http.delete<unknown>(`${SERVER}/products/${id}/bookmarks`);
  }
}
