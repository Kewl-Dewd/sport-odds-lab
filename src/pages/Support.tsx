import { ExternalLink, LifeBuoy, Phone } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Jurisdiction } from "@/data/jurisdictions";
import { useClassSettings } from "@/hooks/useClassSettings";
import { NO_PROVINCE_NOTE, confirmedJurisdiction } from "@/lib/classSettings";

interface Resource {
  name: string;
  description: string;
  phone: string;
  phoneHref?: string;
  url?: string;
  urlLabel?: string;
}

// Canada-wide services, shown to everyone.
const NATIONAL_RESOURCES: Resource[] = [
  {
    name: "211",
    description:
      "Information and referrals to community, social, government and health services across Canada, including local addiction and mental-health support.",
    phone: "Call 211",
    phoneHref: "tel:211",
    url: "https://211.ca/",
    urlLabel: "211 Canada",
  },
  {
    name: "Responsible Gambling Council",
    description:
      "Canada-wide gambling information, support resources and a directory of free, confidential counselling and provincial helplines.",
    phone: "Find your provincial helpline online",
    url: "https://responsiblegambling.org/for-the-public/problem-gambling-help/help-for-canadians/",
    urlLabel: "Help for Canadians",
  },
  {
    name: "9-8-8 Suicide Crisis Helpline",
    description:
      "Free, confidential 24/7 support anywhere in Canada if you are thinking about suicide or are worried about someone else. Call or text 9-8-8 in English or French.",
    phone: "Call or text 988",
    phoneHref: "tel:988",
    url: "https://988.ca/",
    urlLabel: "9-8-8 Canada",
  },
];

/** The class's province adds its own helpline once that entry is confirmed. */
function provinceResources(province?: Jurisdiction): Resource[] {
  if (!province) return [];
  const [name, number] = province.helpline.split(/,\s*(?=[\d-]+$)/);
  return [{
    name,
    description: `Gambling support for ${province.name}. The regulator is ${province.regulator}; the legal age for sports betting is ${province.legalAge}.`,
    phone: number ?? province.helpline,
    phoneHref: number ? `tel:+${number.replace(/\D/g, "")}` : undefined,
  }];
}

export default function Support() {
  const settings = useClassSettings();
  const province = confirmedJurisdiction(settings);
  const resources = [...provinceResources(province), ...NATIONAL_RESOURCES];
  return (
    <div className="container max-w-3xl space-y-6 py-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <LifeBuoy className="h-6 w-6 text-primary" /> Support Resources
        </h1>
        <p className="text-sm text-muted-foreground">
          If gambling is affecting you or someone you know, these {province ? `${province.name} and ` : ""}Canada-wide
          services can help.{!province && ` ${NO_PROVINCE_NOTE}`}
        </p>
      </div>
      <div className="space-y-3">
        {resources.map((resource) => (
          <Card key={resource.name}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{resource.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="text-muted-foreground">{resource.description}</p>
              <p className="flex flex-wrap items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {resource.phoneHref ? (
                  <a className="font-medium text-primary underline-offset-4 hover:underline" href={resource.phoneHref}>
                    {resource.phone}
                  </a>
                ) : (
                  <span className="font-medium">{resource.phone}</span>
                )}
              </p>
              {resource.url && <a
                className="inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline"
                href={resource.url}
                target="_blank"
                rel="noreferrer"
              >
                {resource.urlLabel}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>}
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        If you or someone else is in immediate danger, call 911. For suicide crisis support in
        Canada, call or text 988 any time.
      </p>
    </div>
  );
}
