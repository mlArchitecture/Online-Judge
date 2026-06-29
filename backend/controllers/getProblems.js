import Problem from '../models/problems.js';

export const getProblemsController = async (req, res) => {
  try {
    const problems = await Problem.find();// Returns all the problems in db
    res.status(200).json(problems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};