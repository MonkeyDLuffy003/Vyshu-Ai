export type AutonomousCommandType =
  | 'NAVIGATE'
  | 'STOP'
  | 'INTERACT'
  | 'TURN_AROUND'
  | 'FACE_USER'
  | 'UNKNOWN';

export interface InterpretedCommand {
  type: AutonomousCommandType;
  destinationId?: string;
  targetObjectId?: string;
  turnAngle?: number;
  speechResponse: string;
  rawInput: string;
}

export class CommandInterpreter {
  public interpret(input: string, currentCharacterHeading: number): InterpretedCommand {
    const text = input.toLowerCase().trim();

    // 1. Highest Priority: STOP
    if (
      text === 'stop' ||
      text.includes('stop') ||
      text.includes('halt') ||
      text.includes('freeze') ||
      text.includes('wait here')
    ) {
      return {
        type: 'STOP',
        speechResponse: 'Stopping immediately.',
        rawInput: input,
      };
    }

    // 2. Workstation Navigation & Interaction
    if (
      text.includes('workstation') ||
      text.includes('computer desk') ||
      text.includes('desk') ||
      text.includes('terminal')
    ) {
      if (text.includes('interact') || text.includes('use') || text.includes('type')) {
        return {
          type: 'INTERACT',
          targetObjectId: 'workstation',
          destinationId: 'workstation',
          speechResponse: 'Heading to my workstation to access the console.',
          rawInput: input,
        };
      }
      return {
        type: 'NAVIGATE',
        destinationId: 'workstation',
        speechResponse: 'Navigating to my AI workstation.',
        rawInput: input,
      };
    }

    // 3. Knowledge Room Navigation
    if (
      text.includes('knowledge') ||
      text.includes('lab') ||
      text.includes('research') ||
      text.includes('second room') ||
      text.includes('archives')
    ) {
      return {
        type: 'NAVIGATE',
        destinationId: 'knowledge_room',
        speechResponse: 'Walking through the corridor to the Knowledge Wing.',
        rawInput: input,
      };
    }

    // 4. Doorway Navigation
    if (text.includes('door') || text.includes('exit') || text.includes('corridor')) {
      return {
        type: 'NAVIGATE',
        destinationId: 'door',
        speechResponse: 'Moving towards the corridor doorway.',
        rawInput: input,
      };
    }

    // 5. Main Room / Return Home
    if (
      text.includes('main room') ||
      text.includes('return') ||
      text.includes('home') ||
      text.includes('your room') ||
      text.includes('center')
    ) {
      return {
        type: 'NAVIGATE',
        destinationId: 'main_room',
        speechResponse: 'Returning to the main suite center.',
        rawInput: input,
      };
    }

    // 6. Come Here / Entrance
    if (
      text.includes('come here') ||
      text.includes('come to me') ||
      text.includes('entrance') ||
      text.includes('front')
    ) {
      return {
        type: 'NAVIGATE',
        destinationId: 'entrance',
        speechResponse: 'Coming over to the front entrance.',
        rawInput: input,
      };
    }

    // 7. Executive Lounge
    if (text.includes('lounge') || text.includes('sofa') || text.includes('couch')) {
      return {
        type: 'NAVIGATE',
        destinationId: 'lounge',
        speechResponse: 'Heading over to the lounge area.',
        rawInput: input,
      };
    }

    // 8. Turn Around
    if (text.includes('turn around') || text.includes('about face') || text.includes('look back')) {
      return {
        type: 'TURN_AROUND',
        turnAngle: currentCharacterHeading + Math.PI,
        speechResponse: 'Turning around 180 degrees.',
        rawInput: input,
      };
    }

    // 9. Face Me
    if (text.includes('face me') || text.includes('look at me') || text.includes('turn to me')) {
      return {
        type: 'FACE_USER',
        turnAngle: 0, // Face south towards viewer/entrance
        speechResponse: 'Facing you now.',
        rawInput: input,
      };
    }

    // 10. Interact with computer directly
    if (text.includes('interact') || text.includes('open computer') || text.includes('operate')) {
      return {
        type: 'INTERACT',
        targetObjectId: 'workstation',
        destinationId: 'workstation',
        speechResponse: 'Accessing workstation terminal.',
        rawInput: input,
      };
    }

    return {
      type: 'UNKNOWN',
      speechResponse: 'I did not recognize that destination. Try "Go to workstation", "Go to knowledge room", or "Walk to the door".',
      rawInput: input,
    };
  }
}

export const commandInterpreter = new CommandInterpreter();
