import { HugeiconsIcon, type HugeiconsIconProps } from "@hugeicons/react";
import {
  Alert02Icon,
  ArrowDown01Icon,
  ArrowLeft02Icon,
  ArrowRight02Icon,
  ArrowUpRight01Icon,
  Cancel01Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  CrownIcon,
  InformationCircleIcon,
  Loading03Icon,
  Menu01Icon,
  Moon02Icon,
  Search01Icon,
  Sun03Icon,
  Tick02Icon,
  ViewIcon,
  ViewOffSlashIcon,
} from "@hugeicons/core-free-icons";

type IconProps = Omit<HugeiconsIconProps, "icon">;

/** Hugeicons, wrapped so call sites read like plain components and stay tree-shakeable. */
const make = (icon: HugeiconsIconProps["icon"], name: string) => {
  const Icon = ({ strokeWidth = 1.8, ...props }: IconProps) => (
    <HugeiconsIcon icon={icon} strokeWidth={strokeWidth} aria-hidden {...props} />
  );
  Icon.displayName = name;
  return Icon;
};

export const AlertIcon = make(Alert02Icon, "AlertIcon");
export const ArrowLeft = make(ArrowLeft02Icon, "ArrowLeft");
export const ArrowRight = make(ArrowRight02Icon, "ArrowRight");
export const ArrowUpRight = make(ArrowUpRight01Icon, "ArrowUpRight");
export const Check = make(Tick02Icon, "Check");
export const CheckCircle = make(CheckmarkCircle02Icon, "CheckCircle");
export const ChevronDown = make(ArrowDown01Icon, "ChevronDown");
export const Close = make(Cancel01Icon, "Close");
export const Crown = make(CrownIcon, "Crown");
export const ErrorCircle = make(CancelCircleIcon, "ErrorCircle");
export const Eye = make(ViewIcon, "Eye");
export const EyeOff = make(ViewOffSlashIcon, "EyeOff");
export const Info = make(InformationCircleIcon, "Info");
export const Loader = make(Loading03Icon, "Loader");
export const Menu = make(Menu01Icon, "Menu");
export const Moon = make(Moon02Icon, "Moon");
export const Search = make(Search01Icon, "Search");
export const Sun = make(Sun03Icon, "Sun");
