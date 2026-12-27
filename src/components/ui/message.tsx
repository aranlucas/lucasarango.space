import * as React from "react";
import { cn } from "cn";

function Message({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message"
      className={cn("group/message relative flex w-full min-w-0 gap-2 text-sm", className)}
      {...props}
    />
  );
}

function MessageContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-content"
      className={cn("flex w-full min-w-0 flex-col gap-2.5 wrap-break-word", className)}
      {...props}
    />
  );
}

function MessageFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-footer"
      className={cn(
        "flex max-w-full min-w-0 items-center px-3 text-xs font-medium text-muted-foreground group-has-data-[variant=ghost]/message:px-0",
        className,
      )}
      {...props}
    />
  );
}

export { Message, MessageContent, MessageFooter };
