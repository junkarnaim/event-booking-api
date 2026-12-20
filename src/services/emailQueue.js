export const enqueueEmailJob = (jobName, job) => {
  setImmediate(async () => {
    try {
      await job();
      console.log(`[EMAIL JOB] ${jobName}: completed`);
    } catch (error) {
      console.error(
        `[EMAIL JOB] ${jobName}: failed`,
        error.message
      );
    }
  });
};
