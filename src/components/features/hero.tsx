import Image from "next/image";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32">
      <div className="container px-4 md:px-6">
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 xl:gap-24">
          <div className="flex flex-col justify-center space-y-4">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                Holistic Healing
              </h1>
              <p className="max-w-[600px] text-muted-foreground md:text-xl">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit, Nam at justo dignissim, faucibus mauris eget, interdum tellus. Duis sem ligula, condimentum non.
              </p>
            </div>
            <div className="flex flex-col gap-2 min-[400px]:flex-row">
              <Button size="lg">Learn More</Button>
            </div>
          </div>
          <Image
            alt="Hero"
            className="mx-auto aspect-[4/3] overflow-hidden rounded-xl object-contain sm:w-full"
            height="550"
            src="https://storage.googleapis.com/project-prophet-prod/sentiheal-hero.png"
            width="550"
          />
        </div>
      </div>
    </section>
  );
}
