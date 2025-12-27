const Job = require('../models/Job');

// Get all jobs
const getAllJobs = async (req, res) => {
  try {
    const { 
      location, 
      employmentType, 
      experienceLevel, 
      isRemote, 
      search,
      minSalary,
      maxSalary 
    } = req.query;
    
    // Build filter object
    const filter = { isActive: true };
    
    if (location) {
      filter.location = new RegExp(location, 'i');
    }
    
    if (employmentType) {
      filter.employmentType = employmentType;
    }
    
    if (experienceLevel) {
      filter.experienceLevel = experienceLevel;
    }
    
    if (isRemote !== undefined) {
      filter.isRemote = isRemote === 'true';
    }
    
    if (search) {
      filter.$text = { $search: search };
    }
    
    if (minSalary || maxSalary) {
      filter['salary.min'] = {};
      if (minSalary) filter['salary.min'].$gte = parseInt(minSalary);
      if (maxSalary) filter['salary.min'].$lte = parseInt(maxSalary);
    }
    
    const jobs = await Job.find(filter)
      .sort({ createdAt: -1 });
    
    // Return plain JSON array following REST principles
    res.json(jobs);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching jobs',
      error: error.message
    });
  }
};

// Get single job by ID
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }
    
    // Return plain object following REST principles
    res.json(job);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching job',
      error: error.message
    });
  }
};

// Apply for a job
const applyForJob = async (req, res) => {
  try {
    const { 
      applicantName, 
      applicantEmail, 
      coverLetter, 
      resumeUrl 
    } = req.body;
    
    if (!applicantName || !applicantEmail) {
      return res.status(400).json({
        success: false,
        message: 'Applicant name and email are required'
      });
    }
    
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }
    
    if (!job.isActive) {
      return res.status(400).json({
        success: false,
        message: 'This job is no longer accepting applications'
      });
    }
    
    // Check if application deadline has passed
    if (job.applicationDeadline && new Date() > job.applicationDeadline) {
      return res.status(400).json({
        success: false,
        message: 'Application deadline has passed'
      });
    }
    
    // In a real application, you would:
    // 1. Save the application to a separate Applications collection
    // 2. Send confirmation email to applicant
    // 3. Notify the company about the new application
    
    res.json({
      success: true,
      message: 'Application submitted successfully',
      data: {
        jobTitle: job.title,
        company: job.company,
        applicantName,
        applicationDate: new Date(),
        status: 'Submitted'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error submitting application',
      error: error.message
    });
  }
};

module.exports = {
  getAllJobs,
  getJobById,
  applyForJob
};

