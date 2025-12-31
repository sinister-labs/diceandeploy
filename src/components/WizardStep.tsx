import { Progress } from "@/components/ui/progress";

interface WizardStepProps {
  stepNumber: number;
  totalSteps: number;
  children: React.ReactNode;
}

export function WizardStep({ stepNumber, totalSteps, children }: WizardStepProps) {
  const progress = (stepNumber / totalSteps) * 100;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>
            Schritt {stepNumber} von {totalSteps}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} />
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}
