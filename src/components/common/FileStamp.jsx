import { cn } from "@/lib/utils";

export default function FileStamp({ type, className }) {
  return (
    <span
      className={cn(
        "inline-flex -rotate-3 items-center rounded-md border-[1.5px] border-foreground bg-card px-2 py-1 font-mono text-[10px] font-semibold uppercase leading-none tracking-widest text-foreground",
        className
      )}
    >
      {type}
    </span>
  );
}