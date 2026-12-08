"use client";
import Link from "next/link";
import {
  HeartIcon,
  LogInIcon,
  SearchIcon,
  ShoppingBagIcon,
  UserCircle,
} from "lucide-react";
import { Button } from "@base-ui/react";
import Signup from "./auth/signup/page";
import Signin from "./auth/signin/page";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const [signupOpen, setSignupOpen] = useState(false);
  const [signinOpen, setSigninOpen] = useState(false);

  const { user, loading, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      console.log("Logged out successfully");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="flex justify-between  items-center">
      <div className="font-bold text-3xl">3legant.</div>
      <div className="flex gap-10 text-gray-500">
        <Link className=" hover:text-black" href="/">
          Home
        </Link>
        <Link className=" hover:text-black" href="#shop">
          Shop
        </Link>
        <Link className=" hover:text-black" href="#product">
          Product
        </Link>
        <Link className=" hover:text-black" href="#contact">
          Contact Us
        </Link>
      </div>
      <div className="flex gap-4">
        <Button>
          <SearchIcon />
        </Button>
        {loading ? (
          <UserCircle className="h-6 w-6 opacity-40" />
        ) : user ? (
          <button>
            <UserCircle className="h-6 w-6" />
          </button>
        ) : (
          <Button onClick={() => setSigninOpen(true)}>
            <LogInIcon className="h-6 w-6" />
          </Button>
        )}

        <Button onClick={handleLogout}>
          <ShoppingBagIcon />
        </Button>
        <Button>
          <HeartIcon />{" "}
        </Button>
        <Signup
          open={signupOpen}
          onOpenChange={setSignupOpen}
          onSwitchToSignin={() => {
            setSignupOpen(false);
            setSigninOpen(true);
          }}
        />
        <Signin
          open={signinOpen}
          onOpenChange={setSigninOpen}
          onSwitchToSignup={() => {
            setSigninOpen(false);
            setSignupOpen(true);
          }}
        />
      </div>
    </div>
  );
}
