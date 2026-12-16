import { notFound } from "next/navigation";
import { GroupPage } from "@/components/GroupPage";
import { groupBySlug, groups } from "@/lib/social";

export function generateStaticParams() {
  return groups.map((g) => ({ slug: g.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const group = groupBySlug((await params).slug);
  if (!group) notFound();
  return <GroupPage group={group} />;
}
