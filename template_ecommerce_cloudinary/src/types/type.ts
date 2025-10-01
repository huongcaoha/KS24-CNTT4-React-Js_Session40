export type CategoryStatus = "active" | "inactive";

export type Category = {
  id: string;
  name: string;
  description: string;
  status:  "active" | "inactive";
};

export type ProductStatus = "active" | "inactive";

export interface Product {
     id: string;
  code: string;
  name: string;
  category: string;
  price: number;
  image: string;
  status:  "active" | "inactive";
};


