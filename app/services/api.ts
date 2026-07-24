import { authApi } from './authApi';
import { productApi } from './productApi';
import { categoryApi } from './categoryApi';
import { userApi } from './userApi';
import { ordersApi } from './ordersApi';
import { locationsApi } from './locationsApi';
import { recommendationsApi } from './recommendationsApi';

export { useCreateRecommendationMutation } from './recommendationsApi';

export const api = {
  authApi,
  productApi,
  categoryApi,
  ordersApi,
  userApi,
  locationsApi,
  recommendationsApi,
};
