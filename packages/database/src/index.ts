export const db = {
  // Placeholder for future Prisma or SQL Server connection
  query: (sql: string) => {
    console.log(`Executing query on SQL Server: ${sql}`);
    return Promise.resolve([]);
  },
};
