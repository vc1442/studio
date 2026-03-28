import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge";

const careerPaths = [
    {
        series: "Science Series S1",
        subjects: "Pure Maths with Mechanics, Physics, Chemistry",
        careers: [
            { name: "Mechanical Engineering", description: "Design, develop, build, and test mechanical and thermal sensors and devices.", universityCourses: ["B.Eng in Mechanical Engineering", "Robotics", "Aerospace Engineering"] },
            { name: "Computer Science", description: "Study of computation, automation, and information. Spans theoretical disciplines to practical disciplines.", universityCourses: ["B.Sc. in Computer Science", "Software Engineering", "Artificial Intelligence"] },
            { name: "Civil Engineering", description: "Deals with the design, construction, and maintenance of the physical and naturally built environment.", universityCourses: ["B.Eng in Civil Engineering", "Structural Engineering", "Environmental Engineering"] },
        ]
    },
    {
        series: "Science Series S2",
        subjects: "Biology, Chemistry, Physics/Maths",
        careers: [
            { name: "Medicine", description: "The science and practice of caring for a patient, managing the diagnosis, prognosis, prevention, treatment, palliation of their injury or disease.", universityCourses: ["Doctor of Medicine (MD)", "Pharmacy", "Medical Laboratory Science"] },
            { name: "Biomedical Science", description: "A set of sciences applying portions of natural science or formal science, or both, to knowledge, interventions, or technology that are of use in healthcare or public health.", universityCourses: ["B.Sc. in Biomedical Sciences", "Genetics", "Microbiology"] },
        ]
    },
    {
        series: "Arts Series A1/A3/A5",
        subjects: "Literature, History, French, Philosophy",
        careers: [
            { name: "Law", description: "The system of rules that a particular country or community recognizes as regulating the actions of its members and may enforce by the imposition of penalties.", universityCourses: ["Bachelor of Laws (LLB)", "International Relations", "Political Science"] },
            { name: "Journalism & Mass Communication", description: "The production and distribution of reports on recent events. The field includes print, broadcast, and digital media.", universityCourses: ["B.A. in Journalism", "Mass Communication", "Public Relations"] },
        ]
    },
    {
        series: "Arts Series A2/A4",
        subjects: "History, Economics, Geography",
        careers: [
            { name: "Business Administration", description: "Involves the management of a business, government, or non-profit organization.", universityCourses: ["B.Sc. in Business Administration", "Marketing", "Finance and Banking", "Accountancy"] },
            { name: "Urban & Regional Planning", description: "A technical and political process that is focused on the development and design of land use and the built environment.", universityCourses: ["B.Sc. in Urban and Regional Planning", "Geography", "Environmental Management"] },
        ]
    }
];


export default function CareerEncyclopediaPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Career Encyclopedia</h1>
                <p className="text-muted-foreground">
                    Explore potential university courses and career paths based on A-Level subject combinations.
                </p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>A-Level Career Paths</CardTitle>
                    <CardDescription>
                        This guide provides insights into careers that align with different Advanced Level subject series.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        {careerPaths.map((path, index) => (
                            <AccordionItem key={index} value={`item-${index}`}>
                                <AccordionTrigger>
                                    <div className="text-left">
                                        <h4 className="font-bold text-lg text-primary">{path.series}</h4>
                                        <p className="text-sm text-muted-foreground">{path.subjects}</p>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <div className="space-y-4 pl-4 border-l-2 border-primary/20">
                                        {path.careers.map((career, cIndex) => (
                                            <div key={cIndex} className="p-4 rounded-lg bg-slate-50 border">
                                                <h5 className="font-bold text-md mb-2">{career.name}</h5>
                                                <p className="text-sm text-slate-600 mb-3">{career.description}</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {career.universityCourses.map((course, uIndex) => (
                                                         <Badge key={uIndex} variant="secondary">{course}</Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </CardContent>
            </Card>

        </div>
    );
}
