import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRegister } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { FaceCapture } from "@/components/FaceCapture";
import { ArrowLeft, ChevronRight, CheckCircle2, UserPlus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  voterId: z.string().min(4, "Voter ID must be at least 4 chars"),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const [step, setStep] = useState<1 | 2>(1);
  const [faceDescriptor, setFaceDescriptor] = useState<number[] | null>(null);
  const { mutate: register, isPending, error } = useRegister();
  
  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", voterId: "" },
  });

  const onNextStep = async () => {
    const isValid = await form.trigger();
    if (isValid) setStep(2);
  };

  const onSubmit = (data: RegisterForm) => {
    if (!faceDescriptor) return;
    register({ ...data, faceDescriptor });
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4 md:p-8">
      <div className="w-full max-w-2xl">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Login
          </Link>
          <div className="flex items-center justify-between">
             <h1 className="text-3xl font-bold font-display">Voter Registration</h1>
             <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-muted'}`} />
                <div className="w-8 h-0.5 bg-muted" />
                <div className={`w-3 h-3 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
             </div>
          </div>
          <p className="text-muted-foreground mt-2">Create your secure digital voting identity.</p>
        </div>

        <Card className="border-border/50 shadow-xl overflow-hidden">
          <div className="h-2 bg-secondary w-full">
            <div 
              className="h-full bg-primary transition-all duration-500 ease-out" 
              style={{ width: step === 1 ? '50%' : '100%' }}
            />
          </div>

          <CardContent className="p-8">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  <Form {...form}>
                    <form className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John Doe" {...field} className="h-11" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                         <FormField
                          control={form.control}
                          name="voterId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Voter ID</FormLabel>
                              <FormControl>
                                <Input placeholder="Unique ID Number" {...field} className="h-11" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email Address</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="john@example.com" {...field} className="h-11" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="Create a strong password" {...field} className="h-11" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button 
                        type="button" 
                        onClick={onNextStep} 
                        className="w-full h-12 text-base mt-4"
                      >
                        Continue to Face Setup
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    </form>
                  </Form>
                </motion.div>
              ) : (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-semibold mb-2">Biometric Setup</h3>
                    <p className="text-muted-foreground text-sm">
                      We need to scan your face to secure your voting rights. 
                      This data is encrypted and only used for verification.
                    </p>
                  </div>

                  <div className="max-w-md mx-auto">
                    {!faceDescriptor ? (
                       <FaceCapture 
                         onCapture={(descriptor) => setFaceDescriptor(descriptor)} 
                         label="Scan My Face"
                       />
                    ) : (
                      <div className="text-center space-y-4 py-8">
                        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                          <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
                        </div>
                        <h3 className="text-xl font-bold text-green-600 dark:text-green-400">Face Scanned Successfully</h3>
                        <p className="text-muted-foreground">Your biometric profile is ready to be linked.</p>
                        <Button 
                           variant="outline" 
                           onClick={() => setFaceDescriptor(null)}
                           className="mt-2"
                        >
                          Retake Photo
                        </Button>
                      </div>
                    )}
                  </div>

                  {error && (
                    <div className="p-4 bg-destructive/10 text-destructive rounded-lg text-center font-medium">
                      {error.message}
                    </div>
                  )}

                  <div className="flex gap-4 pt-4">
                    <Button 
                      variant="outline" 
                      onClick={() => setStep(1)} 
                      className="flex-1 h-12"
                      disabled={isPending}
                    >
                      Back
                    </Button>
                    <Button 
                      onClick={form.handleSubmit(onSubmit)} 
                      disabled={!faceDescriptor || isPending}
                      className="flex-1 h-12 gap-2"
                    >
                      {isPending ? (
                        "Creating Account..." 
                      ) : (
                        <>
                          <UserPlus className="w-5 h-5" />
                          Complete Registration
                        </>
                      )}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
