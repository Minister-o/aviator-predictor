# Aviator Predictor Deployment Guide

This guide explains how to deploy the Aviator Predictor system to Render or similar hosting platforms.

## Deployment to Render

### Step 1: Prepare Your Code

1. Make sure all your files are organized in a single directory
2. Ensure you have a `package.json` file with all dependencies
3. Create a `.gitignore` file to exclude unnecessary files

### Step 2: Create a Git Repository

1. Initialize a Git repository in your project directory:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. Create a repository on GitHub, GitLab, or another Git hosting service
3. Push your code to the remote repository:
   ```bash
   git remote add origin <your-repository-url>
   git push -u origin main
   ```

### Step 3: Deploy to Render

1. Go to [render.com](https://render.com) and sign up for an account
2. Click "New" and select "Web Service"
3. Connect your Git repository (GitHub, GitLab, etc.)
4. Configure your web service:
   - **Name**: aviator-predictor
   - **Environment**: Node
   - **Build command**: `npm install`
   - **Start command**: `npm start`
   - **Branch**: main (or your default branch)

### Step 4: Configure Environment Variables

In the Render dashboard, go to your web service settings and add these environment variables:

```
PORT=3000
JWT_SECRET=your_secure_secret_key_here
NODE_ENV=production
```

### Step 5: Add Database (Optional but Recommended)

For production use, you should use a proper MongoDB database:

1. **MongoDB Atlas** (Recommended):
   - Create an account at [mongodb.com](https://www.mongodb.com/cloud/atlas)
   - Create a free cluster
   - Get your connection string
   - Add this environment variable:
     ```
     MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/aviatorpredictor
     ```

2. **Render MongoDB**:
   - In Render, create a new "Database" service
   - Select MongoDB
   - Get the connection string and add it as an environment variable

### Step 6: Deploy

1. Click "Create Web Service"
2. Render will automatically build and deploy your application
3. Wait for the build to complete (this may take a few minutes)
4. Once deployed, Render will provide you with a URL like:
   `https://aviator-predictor.onrender.com`

### Step 7: Custom Domain (Optional)

1. In your Render web service settings, go to "Custom Domains"
2. Add your custom domain
3. Follow the DNS instructions to point your domain to Render

## Alternative Deployment Options

### Heroku

1. Install Heroku CLI
2. Log in: `heroku login`
3. Create app: `heroku create your-app-name`
4. Deploy: `git push heroku main`
5. Set environment variables: `heroku config:set JWT_SECRET=your_secret`

### Vercel

1. Install Vercel CLI
2. Run `vercel` in your project directory
3. Follow the prompts to deploy

### DigitalOcean App Platform

1. Create a DigitalOcean account
2. Go to App Platform
3. Connect your Git repository
4. Configure build settings
5. Deploy

## Environment Variables

Make sure to set these environment variables in your deployment platform:

```
PORT=3000
JWT_SECRET=your_secure_secret_key_here
NODE_ENV=production
MONGODB_URI=your_mongodb_connection_string (if using MongoDB)
```

## Troubleshooting

### Common Issues

1. **Build Failures**:
   - Check that all dependencies are in package.json
   - Ensure Node.js version compatibility

2. **Runtime Errors**:
   - Check environment variables
   - Verify database connections
   - Check logs in your deployment platform

3. **Performance Issues**:
   - Consider upgrading your plan on Render
   - Optimize database queries
   - Add caching where appropriate

### Monitoring

1. Enable logging in your deployment platform
2. Set up error tracking (Sentry, etc.)
3. Monitor resource usage
4. Set up uptime monitoring

## Scaling

For production use with many users:

1. Upgrade your Render plan
2. Use a managed MongoDB service
3. Add a CDN for static assets
4. Implement caching
5. Consider load balancing

## Security Considerations

1. Use HTTPS (Render provides this automatically)
2. Set strong JWT secrets
3. Validate all user inputs
4. Implement rate limiting
5. Regular security updates

## Backup and Recovery

1. Regular database backups
2. Version control for code
3. Environment variable management
4. Disaster recovery plan

## Cost Estimation

### Render Pricing (as of 2023):

- **Free Tier**: 
  - Web Service: 750 free hours/month
  - Sleeps after 15 minutes of inactivity
- **Starter Plan**: $7/month
  - 512MB RAM, 10GB storage
- **Standard Plan**: $20/month
  - 1GB RAM, 25GB storage

### MongoDB Atlas Pricing:

- **Free Tier**: 512MB storage, shared cluster
- **Starter Plan**: $9/month
  - 5GB storage, dedicated cluster

## Support

For issues with deployment:

1. Check the Render documentation
2. Review your application logs
3. Ensure all environment variables are set correctly
4. Verify your build and start commands