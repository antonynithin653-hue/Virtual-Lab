const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

exports.chat = async (req, res) => {
  const { message, labTitle, labTheory } = req.body;
  if (!message) return res.status(400).json({ message: 'Message is required' });

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'system',
          content: `You are an AI lab assistant for Anna University virtual lab. Current experiment: ${labTitle || 'General'}. Theory: ${labTheory || ''}. Give concise, helpful answers in 3-4 sentences max.`,
        },
        { role: 'user', content: message },
      ],
      max_tokens: 200,
    });

    res.json({ reply: completion.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ message: 'AI service error', error: err.message });
  }
};
