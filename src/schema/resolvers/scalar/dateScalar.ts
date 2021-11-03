import { GraphQLScalarType, Kind } from 'graphql';

export const DateScalar = new GraphQLScalarType({
    name: 'Date',
    description: 'Date custom scalar type',
    serialize(value) {
        console.log('serialize', value)
      return value; // Convert outgoing Date to integer for JSON
    },
    parseValue(value) {
        console.log('parseValue', value)
      return new Date(value); // Convert incoming integer to Date
    },
    parseLiteral(ast) {
        console.log('parseLiteral', ast)
      if (ast.kind === Kind.STRING) {
        console.log('Kind.STRING', new Date(ast.value))
        return new Date(ast.value); // Convert hard-coded AST string to integer and then to Date
      }
      return null; // Invalid hard-coded value (not an integer)
    },
  });