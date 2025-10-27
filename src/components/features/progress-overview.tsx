'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { useEffect, useState, type FC } from 'react';
import { Line, LineChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { generateWeeklySummary, type SummaryFormState } from '@/app/actions';
import { TrendingUp, Sparkles, Info, Loader2 } from 'lucide-react';
import { mockWeeklySentiment } from '@/lib/data';

const chartConfig = {
  sentiment: {
    label: 'Sentiment',
    color: 'hsl(var(--accent))',
  },
};

const initialSummaryState: SummaryFormState = {
  message: null,
  summary: null,
  timestamp: Date.now(),
};

function SummaryButton() {
  const { pending } = useFormStatus();
  return (
    <Button variant="secondary" size="sm" type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : <Sparkles />}
      Generate Weekly Summary
    </Button>
  );
}

export function ProgressOverview() {
  const [state, formAction] = useFormState(generateWeeklySummary, initialSummaryState);
  const [displayedState, setDisplayedState] = useState(initialSummaryState);

  useEffect(() => {
    if (state.timestamp !== displayedState.timestamp) {
      setDisplayedState(state);
    }
  }, [state, displayedState.timestamp]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp />
          Emotional Trend Analysis
        </CardTitle>
        <CardDescription>
          Visualize your emotional journey. These trends are generated from your entries and can be enhanced by powerful analytics tools.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="w-full h-48">
          <ResponsiveContainer>
            <LineChart
              data={mockWeeklySentiment}
              margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
              <YAxis domain={[-1, 1]} tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
              <Tooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
              <Line dataKey="sentiment" type="monotone" stroke="var(--color-sentiment)" strokeWidth={3} dot={true} />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-4">
        {displayedState.summary ? (
           <Alert className="bg-accent/10 border-accent/50">
             <Info className="h-4 w-4 text-accent-foreground" />
             <AlertTitle className="text-accent-foreground">Your AI-Generated Summary</AlertTitle>
             <AlertDescription className="text-muted-foreground">{displayedState.summary}</AlertDescription>
           </Alert>
        ) : (
          <p className="text-xs text-muted-foreground">Click the button below to generate an AI summary of your week based on your entries.</p>
        )}
        <form action={formAction}>
          <SummaryButton />
        </form>
      </CardFooter>
    </Card>
  );
}
