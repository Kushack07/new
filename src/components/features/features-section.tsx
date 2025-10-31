'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Moon, Server, Zap } from "lucide-react";
import Link from "next/link";
import { BandageIcon, MoonZzzIcon, RaccoonIcon } from "../icons/misc";

const features = [
    {
        icon: <BandageIcon className="w-8 h-8 mb-4 text-primary" />,
        title: 'Crisis Support',
        description: 'In moments of crisis, SentiHeal provides immediate access to support resources.',
    },
    {
        icon: <RaccoonIcon className="w-8 h-8 mb-4 text-primary" />,
        title: 'Guided Exercises',
        description: 'Access a library of guided exercises for breathing, mindfulness, and grounding.',
    },
    {
        icon: <MoonZzzIcon className="w-8 h-8 mb-4 text-primary" />,
        title: 'Sleep & Relaxation',
        description: 'Explore sleep stories, calming music, and ambient soundscapes to help you unwind.',
    },
];

export function FeaturesSection() {
    return (
        <section className="w-full py-12 md:py-24 lg:py-32 bg-secondary/20">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Your Personal Wellness Toolkit</h2>
                        <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                            Everything you need to navigate your emotional landscape and find your calm.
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
