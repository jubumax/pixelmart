"use client";

import {
    Children,
    Fragment,
    isValidElement,
    useCallback,
    useEffect,
    useId,
    useRef,
    useState,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

function textOf(node) {
    return Children.toArray(node)
        .map((c) =>
            typeof c === "string" || typeof c === "number"
                ? String(c)
                : isValidElement(c)
                    ? textOf(c.props.children)
                    : ""
        )
        .join("");
}

function collectOptions(children, out = []) {
    Children.forEach(children, (child) => {
        if (!isValidElement(child)) return;
        if (child.type === Fragment) {
            collectOptions(child.props.children, out);
        } else if (child.type === "option") {
            const label = textOf(child.props.children);
            out.push({
                value: String(child.props.value ?? label),
                label,
                disabled: Boolean(child.props.disabled),
            });
        }
    });
    return out;
}

const MENU_MAX_H = 264;

export function Select({
    value,
    onChange,
    children,
    className,
    menuClassName,
    disabled,
    required,
    id,
    name,
    placeholder = "Select…",
    ...rest
}) {
    const options = collectOptions(children);
    const current = String(value ?? "");
    const selectedIndex = options.findIndex((o) => o.value === current);
    const selected = selectedIndex >= 0 ? options[selectedIndex] : null;

    const listId = useId();
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    const typeahead = useRef({ text: "", at: 0 });

    const [pos, setPos] = useState(null);
    const [active, setActive] = useState(-1);
    const open = pos !== null;

    const close = useCallback((refocus = false) => {
        setPos(null);
        if (refocus) triggerRef.current?.focus();
    }, []);

    const openMenu = () => {
        if (disabled || !triggerRef.current) return;
        const r = triggerRef.current.getBoundingClientRect();
        const below = window.innerHeight - r.bottom;
        const flip = below < Math.min(MENU_MAX_H, options.length * 40 + 12) && r.top > below;
        setPos({
            left: r.left,
            width: r.width,
            ...(flip ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }),
        });
        setActive(selectedIndex >= 0 ? selectedIndex : options.findIndex((o) => !o.disabled));
    };

    const choose = (index) => {
        const opt = options[index];
        if (!opt || opt.disabled) return;
        close(true);
        if (opt.value !== current) {
            onChange?.({
                target: { value: opt.value, name, id },
                currentTarget: { value: opt.value, name, id },
            });
        }
    };

    const move = (dir) => {
        if (!options.length) return;
        let i = active;
        for (let n = 0; n < options.length; n++) {
            i = (i + dir + options.length) % options.length;
            if (!options[i].disabled) {
                setActive(i);
                break;
            }
        }
    };


    useEffect(() => {
        if (!open) return;
        const onPointerDown = (e) => {
            if (menuRef.current?.contains(e.target) || triggerRef.current?.contains(e.target)) return;
            close();
        };
        const onScrollOrResize = (e) => {
            if (menuRef.current?.contains(e.target)) return;
            close();
        };
        document.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("resize", onScrollOrResize);
        window.addEventListener("scroll", onScrollOrResize, true);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("resize", onScrollOrResize);
            window.removeEventListener("scroll", onScrollOrResize, true);
        };
    }, [open, close]);

    useEffect(() => {
        if (!open || active < 0) return;
        menuRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
    }, [open, active]);

    const onKeyDown = (e) => {
        if (disabled) return;
        if (!open) {
            if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
                e.preventDefault();
                openMenu();
            }
            return;
        }
        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                move(1);
                break;
            case "ArrowUp":
                e.preventDefault();
                move(-1);
                break;
            case "Home":
                e.preventDefault();
                setActive(options.findIndex((o) => !o.disabled));
                break;
            case "End":
                e.preventDefault();
                setActive(options.length - 1 - [...options].reverse().findIndex((o) => !o.disabled));
                break;
            case "Enter":
            case " ":
                e.preventDefault();
                choose(active);
                break;
            case "Escape":
                e.preventDefault();
                e.stopPropagation();
                close(true);
                break;
            case "Tab":
                close();
                break;
            default:
                if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
                    const now = Date.now();
                    const t = typeahead.current;
                    t.text = now - t.at > 600 ? e.key.toLowerCase() : t.text + e.key.toLowerCase();
                    t.at = now;
                    const hit = options.findIndex(
                        (o) => !o.disabled && o.label.toLowerCase().startsWith(t.text)
                    );
                    if (hit >= 0) setActive(hit);
                }
        }
    };

    const wide = /\bw-full\b/.test(className || "");

    return (
        <span className={cn("relative", wide ? "block w-full" : "inline-block")}>
            <button
                ref={triggerRef}
                type="button"
                id={id}
                role="combobox"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? listId : undefined}
                aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
                disabled={disabled}
                onClick={() => (open ? close() : openMenu())}
                onKeyDown={onKeyDown}
                className={cn(
                    "inline-flex cursor-pointer items-center justify-between gap-2 text-left outline-none transition-[border-color,box-shadow] hover:border-ring/60 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50",
                    open && "border-ring ring-2 ring-ring/25",
                    className
                )}
                {...rest}
            >
                <span className={cn("truncate", !selected && "text-muted-foreground")}>
                    {selected ? selected.label : placeholder}
                </span>
                <ChevronDown
                    aria-hidden="true"
                    className={cn(
                        "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                        open && "rotate-180 text-foreground"
                    )}
                />
            </button>

            {(required || name) && (
                <input
                    tabIndex={-1}
                    aria-hidden="true"
                    required={required}
                    name={name}
                    value={current}
                    onChange={() => { }}
                    onFocus={() => triggerRef.current?.focus()}
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
                />
            )}

            {open &&
                createPortal(
                    <ul
                        ref={menuRef}
                        id={listId}
                        role="listbox"
                        style={{
                            position: "fixed",
                            left: pos.left,
                            top: pos.top,
                            bottom: pos.bottom,
                            minWidth: pos.width,
                            maxHeight: MENU_MAX_H,
                        }}
                        className={cn(
                            "thin-scroll z-[60] w-max max-w-[min(20rem,calc(100vw-1.5rem))] overflow-y-auto rounded-xl border bg-popover p-1.5 text-popover-foreground shadow-[0_12px_32px_-8px_rgba(27,26,23,0.22)] animate-in fade-in-0 zoom-in-95 duration-150",
                            menuClassName
                        )}
                    >
                        {options.map((opt, i) => {
                            const isSelected = i === selectedIndex;
                            return (
                                <li
                                    key={opt.value + i}
                                    id={`${listId}-${i}`}
                                    data-index={i}
                                    role="option"
                                    aria-selected={isSelected}
                                    aria-disabled={opt.disabled || undefined}
                                    onMouseEnter={() => !opt.disabled && setActive(i)}
                                    onClick={() => choose(i)}
                                    className={cn(
                                        "flex cursor-pointer items-center justify-between gap-6 rounded-lg px-3 py-2 text-sm transition-colors",
                                        i === active && "bg-accent",
                                        isSelected && "bg-primary/12 font-semibold text-foreground",
                                        isSelected && i === active && "bg-primary/20",
                                        opt.disabled && "cursor-not-allowed opacity-40"
                                    )}
                                >
                                    <span className="truncate">{opt.label}</span>
                                    {isSelected && (
                                        <Check aria-hidden="true" className="size-4 shrink-0 text-primary-ink" />
                                    )}
                                </li>
                            );
                        })}
                    </ul>,
                    document.body
                )}
        </span>
    );
}