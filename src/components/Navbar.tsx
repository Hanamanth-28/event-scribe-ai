
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, AlertCircle, Server } from "lucide-react";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const Navbar = () => {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [backendStatus, setBackendStatus] = useState<'loading' | 'online' | 'offline'>('loading');

  useEffect(() => {
    // Check backend connection status
    const checkBackendStatus = async () => {
      try {
        const response = await fetch('http://localhost:8080/api/health', {
          signal: AbortSignal.timeout(5000) // 5 second timeout
        });
        if (response.ok) {
          setBackendStatus('online');
        } else {
          setBackendStatus('offline');
        }
      } catch (error) {
        setBackendStatus('offline');
      }
    };

    checkBackendStatus();
    // Check status periodically
    const intervalId = setInterval(checkBackendStatus, 30000); // Every 30 seconds
    
    return () => clearInterval(intervalId);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <CalendarDays className="h-6 w-6 text-brand-600" />
          <span className="text-xl font-bold">EventScribe</span>
        </Link>
        
        <div className="flex items-center gap-4">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge 
                  variant={backendStatus === 'online' ? "outline" : "destructive"} 
                  className="flex items-center gap-1 cursor-help"
                >
                  <Server className="h-3 w-3" />
                  {backendStatus === 'loading' ? 'Connecting...' : 
                   backendStatus === 'online' ? 'Backend Online' : 'Backend Offline'}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                {backendStatus === 'online' 
                  ? 'Spring Boot backend is connected' 
                  : 'Spring Boot backend is not running at http://localhost:8080'}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          {isAuthenticated ? (
            <>
              <Link to="/dashboard">
                <Button variant="ghost">Dashboard</Button>
              </Link>
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link to="/register">
                <Button>Sign Up</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
