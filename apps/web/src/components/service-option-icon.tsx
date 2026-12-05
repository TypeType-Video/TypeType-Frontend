import { Puzzle } from "lucide-react";
import type { ServiceOption } from "../lib/service-options";
import { ServiceIcon } from "./service-icon";

export function ServiceOptionIcon({
  option,
}: {
  option: Pick<ServiceOption, "path" | "color" | "label">;
}) {
  if (option.path)
    return <ServiceIcon path={option.path} color={option.color} label={option.label} />;
  return <Puzzle size={16} color={option.color} role="img" aria-label={option.label} />;
}
