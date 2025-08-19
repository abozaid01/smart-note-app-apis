const { gql } = require("apollo-server-express");

/**
 * GraphQL type definitions for notes
 */
const typeDefs = gql`
  type User {
    _id: ID!
    email: String!
    profilePicture: String
    createdAt: String!
    updatedAt: String!
  }

  type Note {
    _id: ID!
    title: String!
    content: String!
    ownerId: User!
    createdAt: String!
    updatedAt: String!
  }

  type PaginationInfo {
    currentPage: Int!
    totalPages: Int!
    totalCount: Int!
    hasNextPage: Boolean!
    hasPrevPage: Boolean!
  }

  type NotesResponse {
    notes: [Note!]!
    pagination: PaginationInfo!
  }

  type Query {
    notes(
      userId: ID
      title: String
      createdAfter: String
      createdBefore: String
      search: String
      page: Int = 1
      limit: Int = 10
    ): NotesResponse!
  }
`;

module.exports = typeDefs;
