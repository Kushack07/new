'use client';

import { Card, CardContent } from "@/components/ui/card";
import { Quote } from "lucide-react";

// In a real app, this would come from an API or a larger local data file.
const dailyQuotes = [
    { quote: "The best way to get started is to quit talking and begin doing.", author: "Walt Disney" },
    { quote: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { quote: "It’s not whether you get knocked down, it’s whether you get up.", author: "Vince Lombardi" },
    { quote: "The journey of a thousand miles begins with a single step.", author: "Lao Tzu" },
    { quote: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" }
];

export function DailyFocus() {
    // Get a quote for the current day of the year
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    const quote = dailyQuotes[dayOfYear % dailyQuotes.length];

    return (
        <Card className="w-full bg-gradient-to-br from-primary/20 to-secondary/20 border-primary/30">
            <CardContent className="p-6">
                <div className="flex flex-col items-center text-center gap-4">
                    <Quote className="w-10 h-10 text-primary" />
                    <h2 className="text-2xl font-semibold text-foreground">Today's Focus</h2>
                    <p className="text-lg italic text-muted-foreground">"{quote.quote}"</p>
                    <span className="font-medium">- {quote.author}</span>
                </div>
            </CardContent>
        </Card>
    );
}
