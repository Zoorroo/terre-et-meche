const PRODUCT_FIELDS = `
  id
  handle
  title
  description
  productType
  tags
  vendor
  createdAt
  options { name values }
  featuredImage { url altText width height }
  collections(first: 8) { nodes { handle } }
  pieceUnique: metafield(namespace: "custom", key: "piece_unique") { value }
  deposit: metafield(namespace: "custom", key: "consigne_cents") { value }
  variants(first: 50) {
    nodes {
      id
      title
      sku
      availableForSale
      quantityAvailable
      price { amount currencyCode }
      selectedOptions { name value }
      image { url altText width height }
    }
  }
`;

export const PRODUCTS_QUERY = `
  query Products($first: Int!) {
    products(first: $first) {
      nodes { ${PRODUCT_FIELDS} }
    }
  }
`;

export const PRODUCT_QUERY = `
  query Product($handle: String!) {
    product(handle: $handle) { ${PRODUCT_FIELDS} }
  }
`;

export const COLLECTIONS_QUERY = `
  query Collections($first: Int!) {
    collections(first: $first) {
      nodes {
        id
        handle
        title
        description
        products(first: 50) { nodes { handle } }
      }
    }
  }
`;

export const COLLECTION_QUERY = `
  query Collection($handle: String!) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      products(first: 50) { nodes { ${PRODUCT_FIELDS} } }
    }
  }
`;

export const SEARCH_QUERY = `
  query Search($query: String!, $first: Int!) {
    search(first: $first, query: $query, types: [PRODUCT]) {
      nodes { ... on Product { ${PRODUCT_FIELDS} } }
    }
  }
`;

export const AVAILABILITY_QUERY = `
  query Availability($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on ProductVariant {
        id
        availableForSale
        quantityAvailable
      }
    }
  }
`;

export const CART_FRAGMENT = `
  id
  checkoutUrl
  totalQuantity
  lines(first: 50) {
    nodes {
      id
      quantity
      attributes { key value }
      merchandise {
        ... on ProductVariant {
          id
          title
          sku
          availableForSale
          quantityAvailable
          price { amount currencyCode }
          image { url altText width height }
          product {
            handle
            title
            productType
            tags
            pieceUnique: metafield(namespace: "custom", key: "piece_unique") { value }
          }
        }
      }
    }
  }
`;

export const CART_QUERY = `
  query Cart($id: ID!) {
    cart(id: $id) { ${CART_FRAGMENT} }
  }
`;

export const CART_CREATE = `
  mutation CartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart { ${CART_FRAGMENT} }
      userErrors { field message }
    }
  }
`;

export const CART_LINES_ADD = `
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart { ${CART_FRAGMENT} }
      userErrors { field message }
    }
  }
`;

export const CART_LINES_UPDATE = `
  mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart { ${CART_FRAGMENT} }
      userErrors { field message }
    }
  }
`;

export const CART_LINES_REMOVE = `
  mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart { ${CART_FRAGMENT} }
      userErrors { field message }
    }
  }
`;
