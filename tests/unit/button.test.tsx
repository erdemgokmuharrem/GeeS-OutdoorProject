import { vi } from "vitest";
// tests/unit/button.test.tsx
// Button bileşeni smoke testleri

import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("metin render eder", () => {
    render(<Button>Tıkla</Button>);
    expect(screen.getByRole("button", { name: /tıkla/i })).toBeInTheDocument();
  });

  it("disabled durumda devre dışı olur", () => {
    render(<Button disabled>Devre Dışı</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("isLoading durumunda aria-busy=true", () => {
    render(<Button isLoading>Yükleniyor</Button>);
    const btn = screen.getByRole("button");
    expect(btn).toHaveAttribute("aria-busy", "true");
    expect(btn).toBeDisabled();
  });

  it("variant ve size prop'ları çalışır", () => {
    render(<Button variant="danger" size="lg">Sil</Button>);
    expect(screen.getByRole("button", { name: /sil/i })).toBeInTheDocument();
  });

  it("onClick çağrılır", async () => {
    const { userEvent: UserEvent } = await import("@testing-library/user-event");
    const user = UserEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Tıkla</Button>);
    await user.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
