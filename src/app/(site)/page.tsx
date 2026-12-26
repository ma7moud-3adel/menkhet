import type { Metadata } from "next";
import { site } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { HomeView } from "@/views/home";

export const metadata: Metadata = pageMetadata({ title: site.title, description: site.description, path: "/" });

export default HomeView;
