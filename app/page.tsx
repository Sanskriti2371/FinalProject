import Image from "next/image";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";


export default function Home() {

 const user = db.User

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <Button>
        Get Started
      </Button>
    </div>
  );
}
