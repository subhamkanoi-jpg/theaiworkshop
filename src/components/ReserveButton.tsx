import { ArrowRight } from "lucide-react";
import { BOOKING_CLOSED, BOOKING_LINK_LABEL } from "@/config";
import { cn } from "@/lib/utils";

export function ReserveButton({
  className,
  block = false,
  label = "Reserve your seat",
}: {
  className?: string;
  block?: boolean;
  label?: string;
}) {
  return (
    <a
      href="/book"
      className={cn(
        "btn",
        block && "w-full",
        className,
      )}
    >
      {BOOKING_CLOSED ? BOOKING_LINK_LABEL : label} <ArrowRight className="size-5" />
    </a>
  );
}
