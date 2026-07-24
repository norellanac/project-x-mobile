import { createApi } from '@reduxjs/toolkit/query/react';
import baseQueryWithReauth from './baseQueryWithReauth';

interface CreateRecommendationRequest {
  name: string;
  email?: string;
  phone?: string;
  serviceDescription?: string;
  categoryId?: number;
}

interface CreateRecommendationResponse {
  success: boolean;
  data: {
    user: { id: number };
    service: { id: number };
  };
}

export const recommendationsApi = createApi({
  reducerPath: 'recommendationsApi',
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    createRecommendation: builder.mutation<
      CreateRecommendationResponse,
      CreateRecommendationRequest
    >({
      query: (body) => ({ url: 'recommendations/', method: 'POST', body }),
    }),
  }),
});

export const { useCreateRecommendationMutation } = recommendationsApi;
