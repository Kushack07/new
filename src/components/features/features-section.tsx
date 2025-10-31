'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Moon, Server, Zap } from "lucide-react";
import Link from "next/link";
import { BandageIcon, MoonZzzIcon, RaccoonIcon } from "../icons/misc";

const features = [
    {
        icon: <Zap className="w-8 h-8 mb-4 text-primary" />,
        title: 'Proactive AI Insights',
        description: 'SentiHeal listens and suggests meditations or articles based on your journal entries.',
    },
    {
        icon: <Heart className="w-8 h-8 mb-4 text-primary" />,
        title: 'Personalized Plans',
        description: 'Receive a 7-day wellness plan tailored to your goals, with Google Calendar integration.',
    },
    {
        icon: <Server className="w-8 h-8 mb-4 text-primary" />,
        title: 'Built on a Scalable Stack',
        description: 'Powered by Firebase and Gemini, our infrastructure costs are near-zero to start and scale perfectly.',
    },
];

export function FeaturesSection() {
    return (
        <section className="w-full py-12 md:py-24 lg:py-32 bg-secondary/20">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">A Unique Edge in a Massive Market</h2>
                        <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                            The wellness app market is growing, and our innovative features give us a distinct advantage.
                        </p>
                    </div>
                </div>
                <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:max-w-none lg:grid-cols-3 mt-12">
                    {features.map((feature) => (
                        <Card key={feature.title} className="flex flex-col items-center text-center p-6 h-full">
                             {feature.icon}
                            <CardHeader className="p-0">
                                <CardTitle>{feature.title}</CardTitle>
                            </CardHeader>
                            <CardContent className="p-0 mt-2 flex-1">
                                <p className="text-muted-foreground">{feature.description}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}
