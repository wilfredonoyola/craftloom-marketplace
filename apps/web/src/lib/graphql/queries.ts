import { gql } from '@apollo/client';

export const PRODUCT_FIELDS = gql`
  fragment ProductFields on Product {
    id
    title
    slug
    description
    price
    currency
    category
    materials
    images
    stock
    featured
    artisan {
      id
      name
      slug
      workshopName
      location
      verified
    }
  }
`;

export const GET_PRODUCTS = gql`
  ${PRODUCT_FIELDS}
  query GetProducts($filter: ProductFilterInput) {
    products(filter: $filter) {
      ...ProductFields
    }
  }
`;

export const GET_PRODUCT_BY_SLUG = gql`
  ${PRODUCT_FIELDS}
  query GetProductBySlug($slug: String!) {
    product(slug: $slug) {
      ...ProductFields
    }
  }
`;

export const GET_ARTISANS = gql`
  query GetArtisans {
    artisans {
      id
      name
      slug
      workshopName
      location
      specialty
      bio
      avatarUrl
      verified
    }
  }
`;

export const CREATE_PRODUCT = gql`
  ${PRODUCT_FIELDS}
  mutation CreateProduct($input: CreateProductInput!) {
    createProduct(input: $input) {
      ...ProductFields
    }
  }
`;

export const USER_FIELDS = gql`
  fragment UserFields on User {
    id
    name
    email
    role
    artisanId
    isDemo
  }
`;

export const GET_ME = gql`
  ${USER_FIELDS}
  query GetMe {
    me {
      ...UserFields
    }
  }
`;

export const LOGIN = gql`
  ${USER_FIELDS}
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      accessToken
      user {
        ...UserFields
      }
    }
  }
`;

export const REGISTER = gql`
  ${USER_FIELDS}
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      accessToken
      user {
        ...UserFields
      }
    }
  }
`;

export const LOGIN_DEMO = gql`
  ${USER_FIELDS}
  mutation LoginDemo {
    loginDemo {
      accessToken
      user {
        ...UserFields
      }
    }
  }
`;
