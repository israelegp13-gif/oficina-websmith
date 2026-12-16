import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { UserAvatar } from "@/components/auth/UserAvatar";
import { getUserProfile, initialsFrom, safeAvatarUrl } from "@/lib/user-profile";

afterEach(cleanup);

describe("getUserProfile", () => {
  it("usa nome e foto do Google (avatar_url)", () => {
    const profile = getUserProfile({
      email: "rael@example.com",
      user_metadata: {
        full_name: "Rael Silva",
        avatar_url: "https://lh3.googleusercontent.com/a/foto=s96-c",
      },
    });
    expect(profile).toMatchObject({ name: "Rael Silva", initials: "RS" });
    expect(profile.avatarUrl).toBe("https://lh3.googleusercontent.com/a/foto=s96-c");
  });

  it("aceita `picture` e `name` quando o provedor usa esses campos", () => {
    const profile = getUserProfile({
      email: "a@b.co",
      user_metadata: { name: "Maria", picture: "https://cdn.example.com/m.png" },
    });
    expect(profile).toMatchObject({ name: "Maria", initials: "M" });
    expect(profile.avatarUrl).toBe("https://cdn.example.com/m.png");
  });

  it("conta de e-mail e senha: sem foto, iniciais a partir do e-mail", () => {
    const profile = getUserProfile({ email: "joao.souza@example.com", user_metadata: {} });
    expect(profile.avatarUrl).toBeNull();
    expect(profile.name).toBe("joao.souza");
    expect(profile.initials).toBe("JS");
  });

  it("não quebra sem e-mail nem metadados", () => {
    const profile = getUserProfile({ email: undefined, user_metadata: {} });
    expect(profile.name).toBe("Minha conta");
    expect(profile.email).toBeNull();
  });
});

describe("safeAvatarUrl", () => {
  it.each([
    ["javascript:alert(1)"],
    ["http://insecure.example.com/a.png"],
    ["data:image/png;base64,AAAA"],
    ["não é url"],
    [""],
    [42],
    [null],
  ])("rejeita %s", (value) => {
    expect(safeAvatarUrl(value)).toBeNull();
  });
});

describe("initialsFrom", () => {
  it("usa primeira e última palavra", () => {
    expect(initialsFrom("Ana Maria de Souza")).toBe("AS");
    expect(initialsFrom("  lucas  ")).toBe("L");
    expect(initialsFrom("")).toBe("?");
  });
});

describe("UserAvatar", () => {
  it("mostra as iniciais e o nome acessível quando não há foto", () => {
    render(
      <UserAvatar
        profile={{ name: "Rael Silva", email: "rael@example.com", initials: "RS", avatarUrl: null }}
      />,
    );
    expect(screen.getByText("RS")).toBeInTheDocument();
    expect(screen.getByText("Rael Silva")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("mostra as iniciais enquanto a foto carrega ou se ela falhar", () => {
    render(
      <UserAvatar
        profile={{
          name: "Rael Silva",
          email: null,
          initials: "RS",
          avatarUrl: "https://lh3.googleusercontent.com/a/foto",
        }}
      />,
    );
    expect(screen.getByText("RS")).toBeInTheDocument();
  });
});
