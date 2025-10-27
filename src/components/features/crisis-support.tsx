import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LifeBuoy, Phone } from 'lucide-react';

export function CrisisSupport() {
  return (
    <Card className="bg-amber-50 border-amber-200 dark:bg-amber-950 dark:border-amber-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-amber-900 dark:text-amber-100">
          <LifeBuoy />
          Need Immediate Support?
        </CardTitle>
        <CardDescription className="text-amber-800 dark:text-amber-200">
          If you are in a crisis or feel you are in danger, please reach out to a professional immediately. Help is always available.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild className="w-full bg-amber-500 hover:bg-amber-600 text-amber-50">
          <a href="tel:988">
            <Phone className="mr-2 h-4 w-4" />
            Call 988 Crisis & Suicide Lifeline
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}
