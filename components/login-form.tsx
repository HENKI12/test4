"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { login } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await login(username, password);
      if (res.token) {
        localStorage.setItem("token", res.token);
        localStorage.setItem("user", JSON.stringify(res.user));
        toast.success("Login berhasil!");
        setTimeout(() => {
          router.push("/dashboard-full");
        }, 1000);
      } else {
        toast.error("Login gagal: token tidak diterima");
      }
    } catch (error: any) {
      const msg =
        error.response?.data?.message || "Terjadi kesalahan saat login.";
      toast.error("Login gagal", {
        description: msg,
      });
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-6 min-h-screen justify-center items-center bg-white p-6",
        className
      )}
      {...props}
    >
      <Card className="w-full max-w-md bg-white text-black shadow-lg">
        <CardHeader className="text-center">
          {/* Tambahkan PT BIAWAK di sini */}
          <h1 className="text-2xl font-bold text-[#800000] mb-2"> </h1>
          <CardTitle className="text-xl">Welcome back</CardTitle>
          <CardDescription>
            Login with your user and password given
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-6">
              <div className="grid gap-3">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <div className="grid gap-3">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="password"
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pr-10"
                  />
                  <div
                    className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </div>
                </div>
              </div>
              <Button
                type="submit"
                className="w-full bg-[#800000] text-white hover:bg-[#a52a2a]"
              >
                Login
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      <div className="text-black text-center text-xs mt-4">
        By clicking continue, you agree to our{" "}
        <a href="#" className="underline hover:text-maroon-700">
          Terms of Service
        </a>{" "}
        and{" "}
        <a href="#" className="underline hover:text-maroon-700">
          Privacy Policy
        </a>
        .
      </div>
    </div>
  );
}
