"use client";

import { useState } from "react";
import { Check, Eye, EyeOff, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PASSWORD_RULES } from "@/lib/validators";
import { cn } from "@/lib/utils";

export default function PasswordField({
    value,
    onChange,
    error,
    showRules = false,
    id = "password",
    label = "Password",
    autoComplete = "new-password",
}) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            <div className="relative">
                <Input
                    id={id}
                    type={visible ? "text" : "password"}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    autoComplete={autoComplete}
                    aria-invalid={!!error}
                    placeholder="••••••"
                    className="pr-11"
                />
                <button
                    type="button"
                    onClick={() => setVisible((v) => !v)}
                    aria-label={visible ? "Hide password" : "Show password"}
                    className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground"
                >
                    {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
            </div>

            {showRules && (
                <ul className="grid gap-1.5 pt-1">
                    {PASSWORD_RULES.map((rule) => {
                        const ok = rule.test(value);
                        return (
                            <li
                                key={rule.id}
                                className={cn(
                                    "flex items-center gap-2 text-xs transition-colors",
                                    ok ? "text-success" : "text-muted-foreground"
                                )}
                            >
                                {ok ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                                {rule.label}
                            </li>
                        );
                    })}
                </ul>
            )}

            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
}