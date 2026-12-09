import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function UserAvatar(props: any) {
    const { user } = props;
    return (
        <Avatar className="w-10 h-10 bg-sky-500 text-white rounded-full">
            {/* <AvatarImage src="/path-to-user-image.jpg" alt="User" /> */}
            <AvatarFallback className="uppercase font-semibold">{user}</AvatarFallback>
            <span className="sr-only">Toggle user menu</span>
        </Avatar>
    )
}