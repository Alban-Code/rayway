import type { PropsWithChildren } from "react";

interface FilterSectionProps extends PropsWithChildren {
    title: string;
}

export function FilterSection({ title, children }: FilterSectionProps) {

    return (
        <section className="flex flex-col gap-2">
            <h3 className="font-sans text-sm font-medium tracking-normal text-muted-foreground">
                {title}
            </h3>
            <div className="flex flex-wrap gap-1.5">
                {children}
            </div>
        </section>
    )
}