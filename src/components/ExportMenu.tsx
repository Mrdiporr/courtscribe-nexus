// Export Menu Component
// Dropdown menu for exporting session data in various formats

import { useState } from 'react';
import { Download, FileText, Music, FileDown, Archive } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import {
  createSessionZip,
  deliverFile,
  exportToPDF,
  exportAudio,
  exportNotes,
  type ExportTranscript,
} from '@/lib/export';
import type { Session, Marker, Note, Adjournment } from '@/types/session';

interface ExportMenuProps {
  session: Session;
  markers: Marker[];
  notes: Note[];
  adjournments: Adjournment[];
  audioBlob?: Blob | null;
  transcript?: ExportTranscript | null;
}

interface PreparedZip {
  blob: Blob;
  fileName: string;
  sessionId: string;
  audioBlob: Blob;
  transcript: ExportTranscript;
}

export function ExportMenu({ session, markers, notes, adjournments, audioBlob, transcript }: ExportMenuProps) {
  const { toast } = useToast();
  const [preparedZip, setPreparedZip] = useState<PreparedZip | null>(null);
  const [isPreparingZip, setIsPreparingZip] = useState(false);

  const hasTranscriptContent = Boolean(transcript && (
    transcript.text.trim() || transcript.speakerSegments.some(segment => segment.text.trim())
  ));
  const canPrepareZip = Boolean(audioBlob?.size && hasTranscriptContent);
  const zipIsCurrent = Boolean(
    canPrepareZip && preparedZip && preparedZip.sessionId === session.id &&
    preparedZip.audioBlob === audioBlob && preparedZip.transcript === transcript
  );

  const handleExportPDF = async () => {
    try {
      await exportToPDF({ session, markers, notes, adjournments });
      toast({ description: "PDF report exported successfully" });
    } catch (error) {
      console.error('Export error:', error);
      toast({ 
        variant: "destructive",
        description: "Failed to export PDF" 
      });
    }
  };

  const handleExportAudio = async () => {
    if (!audioBlob) {
      toast({ 
        variant: "destructive",
        description: "No audio recording available" 
      });
      return;
    }

    try {
      await exportAudio(audioBlob, session);
      toast({ description: "Audio file exported successfully" });
    } catch (error) {
      console.error('Export error:', error);
      toast({ 
        variant: "destructive",
        description: "Failed to export audio" 
      });
    }
  };

  const handleExportNotes = async () => {
    try {
      await exportNotes({ session, markers, notes, adjournments });
      toast({ description: "Notes exported successfully" });
    } catch (error) {
      console.error('Export error:', error);
      toast({ 
        variant: "destructive",
        description: "Failed to export notes" 
      });
    }
  };

  const handleExportZip = async () => {
    if (zipIsCurrent && preparedZip) {
      try {
        const result = await deliverFile(preparedZip.blob, preparedZip.fileName);
        if (result !== 'cancelled') {
          toast({ description: result === 'shared' ? 'ZIP shared successfully' : 'ZIP download started' });
        }
      } catch {
        toast({ variant: 'destructive', description: 'Could not deliver the ZIP file' });
      }
      return;
    }

    if (!audioBlob || !transcript || !canPrepareZip) return;
    setIsPreparingZip(true);
    try {
      const archive = await createSessionZip({ session, audioBlob, transcript });
      setPreparedZip({
        ...archive,
        sessionId: session.id,
        audioBlob,
        transcript,
      });
      toast({ description: 'ZIP ready. Choose the export option again to download it.' });
    } catch {
      toast({ variant: 'destructive', description: 'Could not prepare the ZIP. Your recording and transcript are unchanged.' });
    } finally {
      setIsPreparingZip(false);
    }
  };

  const zipUnavailableReason = !audioBlob?.size
    ? 'No audio recording available'
    : !hasTranscriptContent
      ? 'No transcript available'
      : zipIsCurrent
        ? 'Ready on this device'
        : 'Prepare on this device';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Export Session</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={handleExportPDF}>
          <FileText className="w-4 h-4 mr-2" />
          <div className="flex flex-col">
            <span>PDF Report</span>
            <span className="text-xs text-muted-foreground">Court-ready document</span>
          </div>
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={handleExportNotes}>
          <FileDown className="w-4 h-4 mr-2" />
          <div className="flex flex-col">
            <span>Markdown Notes</span>
            <span className="text-xs text-muted-foreground">Plain text format</span>
          </div>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem 
          onClick={handleExportAudio}
          disabled={!audioBlob}
        >
          <Music className="w-4 h-4 mr-2" />
          <div className="flex flex-col">
            <span>Audio Recording</span>
            <span className="text-xs text-muted-foreground">
              {audioBlob ? 'WebM format' : 'No recording available'}
            </span>
          </div>
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleExportZip}
          disabled={!canPrepareZip || isPreparingZip}
        >
          <Archive className="w-4 h-4 mr-2" />
          <div className="flex flex-col">
            <span>
              {isPreparingZip
                ? 'Preparing ZIP…'
                : zipIsCurrent
                  ? 'Download Audio + Transcript ZIP'
                  : 'Audio + Transcript ZIP'}
            </span>
            <span className="text-xs text-muted-foreground">
              {zipUnavailableReason}
            </span>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
