import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import FileStamp from "@/components/common/FileStamp";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";

const swatches = [
  ["bg-background", "paper"],
  ["bg-card", "card"],
  ["bg-muted", "sand"],
  ["bg-foreground", "ink"],
  ["bg-primary", "vermilion"],
  ["bg-secondary", "forest"],
  ["bg-success", "success"],
  ["bg-warning", "warning"],
  ["bg-destructive", "danger"],
];

export default function Home() {
  return (
    <>

      <Navbar />

      <main className="section-y">
        <Container className="space-y-12">
          <h1 className="heading-display">
            Digital assets, <span className="text-primary-ink">crafted</span> by
            creators.
          </h1>

          <SectionHeading
            eyebrow="Theme check"
            title="Studio Paper is live"
            description="Heading serif, body Geist, vermilion accent."
          />

          <div className="flex flex-wrap items-center gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <FileStamp type="FIG" />
            <FileStamp type="ZIP" />
            <FileStamp type="PSD" />
          </div>

          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
            {swatches.map(([cls, name]) => (
              <div key={name} className="space-y-2">
                <div className={`${cls} h-16 rounded-xl border shadow-soft`} />
                <p className="font-mono text-xs text-muted-foreground">{name}</p>
              </div>
            ))}
          </div>
        </Container>
      </main>
    </>
  );
}