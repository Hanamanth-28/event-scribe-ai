
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/auth-context";
import { authService } from "@/services/api";
import { CalendarDays, AlertCircle, Server } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await authService.login({ email, password });
      
      if (response.success && response.data) {
        login(response.data.user, response.data.token);
        toast({
          title: "Login successful",
          description: "Welcome back!",
        });
        navigate("/dashboard");
      } else {
        setError(response.message || "Invalid credentials. Please try again.");
        toast({
          variant: "destructive",
          title: "Login failed",
          description: response.message || "Invalid credentials. Please try again.",
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : "An unexpected error occurred. Please try again.";
      
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Login error",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isBackendConnectionError = error && (
    error.includes("Failed to fetch") || 
    error.includes("connect to server") || 
    error.includes("Connection timeout") ||
    error.includes("backend is running")
  );

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <div className="flex justify-center mb-2">
              <CalendarDays className="h-12 w-12 text-brand-600" />
            </div>
            <h2 className="text-3xl font-bold">Welcome back</h2>
            <p className="text-muted-foreground mt-2">
              Sign in to your EventScribe account
            </p>
          </div>
          
          {isBackendConnectionError && (
            <Alert variant="destructive">
              <Server className="h-4 w-4" />
              <AlertDescription>
                <p><strong>Backend connection error:</strong> {error}</p>
                <div className="mt-2 text-sm">
                  <p>Make sure your Spring Boot application is:</p>
                  <ul className="list-disc pl-5 mt-1 space-y-1">
                    <li>Running on <code>http://localhost:8080</code></li>
                    <li>Has CORS configured to allow requests from this frontend</li>
                    <li>Has API endpoints at <code>/api/auth/register</code> and <code>/api/auth/login</code></li>
                  </ul>
                </div>
              </AlertDescription>
            </Alert>
          )}
          
          {error && !isBackendConnectionError && (
            <Alert variant="default">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="youremail@example.com"
                required
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <a 
                  href="#" 
                  className="text-sm text-brand-600 hover:text-brand-700"
                >
                  Forgot password?
                </a>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing In..." : "Sign In"}
            </Button>
          </form>
          
          <div className="text-center mt-4">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link to="/register" className="text-brand-600 hover:text-brand-700">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
