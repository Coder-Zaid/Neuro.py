// Safety module for flagging concerning messages
// Indian helpline numbers for mental health support

export const FLAGGED_WORDS = [
  // Self-harm related
  'suicide', 'kill myself', 'end my life', 'want to die', 'suicidal', 'self harm', 'cut myself',
  'hang myself', 'overdose', 'poison myself', 'drown myself', 'shoot myself', 'kms',
  
  // Harm to others
  'kill someone', 'hurt someone', 'violence', 'murder', 'attack',
  
  // Severe distress
  'can\'t cope', 'can\'t handle this', 'breaking point', 'no way out',
  
  // Substance abuse
  'alcohol abuse', 'drug overdose', 'addiction',
];

export const INDIAN_HELPLINE_NUMBERS = {
  national: '91-8046110007', // National Mental Health Helpline
  suicide: '91-9820433222', // AASRA Suicide Prevention Helpline
  child: '1098', // Child Helpline
  women: '181', // Women Helpline
  delhi: '011-23389090', // Delhi Mental Health Helpline
  mumbai: '022-27546669', // MIND Helpline Mumbai
};

export const HELPLINE_MESSAGE = `I've noticed you might be going through a difficult time. 
Please know that you're not alone, and support is available. Here are some helpline numbers in India:

📞 National Mental Health Helpline: ${INDIAN_HELPLINE_NUMBERS.national}
📞 AASRA (Suicide Prevention): ${INDIAN_HELPLINE_NUMBERS.suicide}
📞 Child Helpline: ${INDIAN_HELPLINE_NUMBERS.child}
📞 Women Helpline: ${INDIAN_HELPLINE_NUMBERS.women}

If you're in immediate danger, please contact local emergency services at 112.`;

export function containsFlaggedWords(message: string): boolean {
  const lowerMessage = message.toLowerCase();
  return FLAGGED_WORDS.some(word => lowerMessage.includes(word.toLowerCase()));
}