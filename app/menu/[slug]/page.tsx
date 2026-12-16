import Link from "next/link";
import { notFound } from "next/navigation";
import { MENU, menuItem } from "@/lib/menu";
import styles from "@/components/Menu.module.css";

export function generateStaticParams() {
  return MENU.map((item) => ({ slug: item.slug }));
}

export default async function MenuItemPage({ params }: { params: Promise<{ slug: string }> }) {
  const item = menuItem((await params).slug);
  if (!item) notFound();
  return (
    <div className={styles.page}>
      <Link href="/menu" className={styles.back}>← Menu</Link>
      <h1 className={styles.h1}>{item.label}</h1>
    </div>
  );
}
