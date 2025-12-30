"use client";

import { Button, Card } from "@repo/ui";

export default function Home() {
  return (
    <main style={{ padding: "2rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "2rem" }}>
      <h1 style={{ fontSize: "2.5rem", fontWeight: "bold" }}>Migration Monorepo App</h1>
      <p style={{ fontSize: "1.2rem" }}>
        Next.js + SQL Server 2022 Migration Project
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
        <Card title="Docs" href="https://nextjs.org/docs">
          Read the Next.js documentation.
        </Card>
        <Card title="TurboRepo" href="https://turbo.build/repo/docs">
          Read the TurboRepo documentation.
        </Card>
        <Card title="SQL Server" href="#">
          Learn about the target database.
        </Card>
      </div>

      <div style={{ marginTop: "2rem" }}>
        <p style={{ marginBottom: "1rem" }}>Shared UI Button Component:</p>
        <Button onClick={() => console.log("Clicked!")}>I am a shared UI component</Button>
      </div>
    </main>
  );
}
