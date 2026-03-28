'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, BookOpen, Building, FlaskConical, PenTool, Milestone, GraduationCap } from 'lucide-react';
import { careerData, CareerOpportunity } from '@/lib/career-data';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type Stage = 'start' | 'education_type' | 'series_list' | 'series_detail';
type EducationType = 'general' | 'technical';
type SeriesType = 'science' | 'arts';

const cardVariants = {
  initial: { opacity: 0, y: 50, rotateY: -30 },
  animate: { opacity: 1, y: 0, rotateY: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  exit: { opacity: 0, y: -50, rotateY: 30, transition: { duration: 0.3, ease: 'easeIn' } },
};

export default function CareerEncyclopediaPage() {
  const [stage, setStage] = useState<Stage>('start');
  const [educationType, setEducationType] = useState<EducationType | null>(null);
  const [seriesType, setSeriesType] = useState<SeriesType | null>(null);
  const [selectedSeries, setSelectedSeries] = useState<any | null>(null);

  const handleBack = () => {
    if (stage === 'series_detail') setStage('series_list');
    else if (stage === 'series_list') setStage('education_type');
    else if (stage === 'education_type') setStage('start');
  };

  const selectEducationType = (type: EducationType) => {
    setEducationType(type);
    setStage('education_type');
  };
  
  const selectSeriesType = (type: SeriesType) => {
    setSeriesType(type);
    setStage('series_list');
  };

  const selectSeries = (series: any) => {
    setSelectedSeries(series);
    setStage('series_detail');
  };

  const renderContent = () => {
    switch (stage) {
      case 'start':
        return (
          <motion.div key="start" variants={cardVariants}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card onClick={() => selectEducationType('general')} className="p-8 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <CardContent className="text-center">
                  <GraduationCap className="w-16 h-16 mx-auto text-primary mb-4" />
                  <h3 className="text-2xl font-bold">General Education</h3>
                  <p className="text-muted-foreground mt-2">Explore paths in Arts and Science series.</p>
                </CardContent>
              </Card>
              <Card onClick={() => selectEducationType('technical')} className="p-8 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <CardContent className="text-center">
                  <Building className="w-16 h-16 mx-auto text-accent mb-4" />
                  <h3 className="text-2xl font-bold">Technical Education</h3>
                  <p className="text-muted-foreground mt-2">Discover careers in technical and industrial fields.</p>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        );

      case 'education_type':
        const isGeneral = educationType === 'general';
        return (
           <motion.div key="education_type" variants={cardVariants}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <Card onClick={() => selectSeriesType('science')} className="p-8 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <CardContent className="text-center">
                  <FlaskConical className="w-16 h-16 mx-auto text-green-500 mb-4" />
                  <h3 className="text-2xl font-bold">Science</h3>
                   <p className="text-muted-foreground mt-2">For analytical and logical thinkers.</p>
                </CardContent>
              </Card>
               <Card onClick={() => selectSeriesType('arts')} className="p-8 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <CardContent className="text-center">
                  <PenTool className="w-16 h-16 mx-auto text-purple-500 mb-4" />
                  <h3 className="text-2xl font-bold">Arts</h3>
                  <p className="text-muted-foreground mt-2">For creative and expressive minds.</p>
                </CardContent>
              </Card>
            </div>
           </motion.div>
        );

      case 'series_list':
        // @ts-ignore
        const seriesList = educationType && seriesType ? careerData[educationType][seriesType] : [];
        return (
          <motion.div key="series_list" variants={cardVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {seriesList.map((series: any) => (
              <Card key={series.seriesCode} onClick={() => selectSeries(series)} className="cursor-pointer hover:shadow-lg hover:border-primary transition-all">
                <CardContent className="p-6">
                  <h4 className="text-xl font-bold text-primary">{series.seriesCode}</h4>
                  <p className="text-sm text-muted-foreground font-mono mt-2">{series.subjects.join(', ')}</p>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        );

      case 'series_detail':
        if (!selectedSeries) return null;
        return (
          <motion.div key="series_detail" variants={cardVariants}>
            <h3 className="text-3xl font-bold mb-2">Opportunities for <span className="text-primary">{selectedSeries.seriesCode}</span></h3>
            <p className="text-muted-foreground font-mono mb-6">{selectedSeries.subjects.join(', ')}</p>
            <div className="space-y-6">
              {Object.entries(selectedSeries.opportunities).map(([field, careers]) => (
                <Card key={field} className="overflow-hidden">
                  <div className="p-4 bg-slate-50 border-b">
                    <h4 className="font-bold text-lg">{field}</h4>
                  </div>
                  <CardContent className="p-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {(careers as string[]).map((career: string) => (
                      <Badge key={career} variant="secondary" className="text-center justify-center py-1">
                        {career}
                      </Badge>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6" style={{ perspective: '1000px' }}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><BookOpen/> Career Encyclopedia</h1>
          <p className="text-muted-foreground">
            Explore potential university courses and career paths based on A-Level subject combinations.
          </p>
        </div>
        {stage !== 'start' && (
          <Button variant="outline" onClick={handleBack} className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {renderContent()}
      </AnimatePresence>

      {stage !== 'start' && (
        <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground mt-8">
            <span className={stage === 'start' ? 'text-primary font-bold' : ''}>Start</span>
            <Milestone className='w-4 h-4'/>
            <span className={stage === 'education_type' ? 'text-primary font-bold' : ''}>{educationType || 'Education Type'}</span>
            <Milestone className='w-4 h-4'/>
            <span className={stage === 'series_list' ? 'text-primary font-bold' : ''}>{seriesType || 'Series Type'}</span>
             <Milestone className='w-4 h-4'/>
            <span className={stage === 'series_detail' ? 'text-primary font-bold' : ''}>{selectedSeries?.seriesCode || 'Details'}</span>
        </div>
      )}
    </div>
  );
}
