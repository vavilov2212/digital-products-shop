import User from './User';
import Product from './Product';
import type { Lists } from ".keystone/types";
import Category from "./Category";
import Cart from "./Cart";
import CartProduct from "./CartProduct";
import Currency from "./Currency";
import Order from "./Order";

export const lists = {
  User,
  Product,
  Category,
  Cart,
  CartProduct,
  Currency,
  Order
} satisfies Lists;
